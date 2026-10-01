# Lesson 01: fetch, status codes, and the async JS underneath

**Time:** ~2–3 hrs · **Branch:** `lesson/01-fetch-status` · **Drills:** `agentLessons/drills/01.js`

---

## Why this matters in STEMple

Open the app in a fresh browser (or clear the cookies). Then go to `/dashboard` with the backend running. You'll be stuck on **"Loading..."** forever.

Here's what happens in `ProtectedRoute.tsx`:

1. `/api/me` returns **401 with an empty body**. That's correct backend behavior.
2. `sessionData.json()` tries to parse `""` as JSON → **throws** `SyntaxError: Unexpected end of JSON input`.
3. That throw happens inside an `async` function, so it becomes a **rejected promise** that nobody handles. You'll see `Uncaught (in promise)` in the console.
4. `setSessionLoginBoolean` is never called, so the state stays `null` and the page stays on "Loading...".

Even if `.json()` hadn't thrown, there's no `else` branch, so a 401 would still never set `false`. And if the backend is down, `sessionLogin()` rethrows and you hit the same dead end.

`NoteService.ts` has the opposite problem: it never checks the status. A 404 or 500 gets parsed and returned as if it were a `NoteCardInterface`.

To fix both, you need a precise model of how promises and `fetch` behave.

---

## JS fundamentals: callbacks → promises → async/await

### 1. Callbacks
A callback is a function you hand to someone else to call later. The JS runtime is single-threaded, so anything slow (timers, network, disk) gets handed off, and your callback runs once the result is ready:

```js
setTimeout(() => console.log("later"), 1000);
console.log("now");          // prints first
```

Node's classic convention is error-first: `(err, data) => {}`. Doing things *in sequence* means nesting, and each level needs its own error check. That's "callback hell", and it's the problem promises solve.

### 2. Promises
A `Promise` is an object representing a value that isn't ready yet. It's always in one of three states:

| State | Meaning | Triggered by |
|---|---|---|
| pending | not settled yet | — |
| fulfilled | has a value | `resolve(value)` / returning from `.then` |
| rejected | has a reason (usually an `Error`) | `reject(err)` / `throw` inside `.then` or an `async` fn |

Once settled, a promise never changes state. You react to it with `.then(onFulfilled)` and `.catch(onRejected)`. Each call returns a **new** promise, which is why chains work:

```js
getUser()
  .then(user => getPosts(user.id))   // returning a promise flattens it into the chain
  .then(posts => console.log(posts))
  .catch(err => console.error(err))  // catches a rejection from ANY step above
```

You can wrap callback APIs yourself with `new Promise((resolve, reject) => { ... })`. That's Drill 2.

### 3. async/await
`async/await` is syntax over promises. It doesn't replace them.

- An `async` function **always returns a promise**. `return x` becomes "fulfilled with x", and `throw e` becomes "rejected with e".
- `await p` pauses *this function only* until `p` settles. Then it either gives you the value or **throws** the rejection reason right there. That's why `try/catch` works with `await`.
- `await` on a non-promise just wraps it, which is why `return await jsonBody` in `NoteService.ts` does nothing useful.

```js
async function load() {
  try {
    const user = await getUser();      // rejection → jumps to catch
    return user.name;
  } catch (e) {
    return null;
  }
}
```

**Event-loop ordering (Drill 0):** synchronous code runs to completion first. Then the *microtasks* run (`.then` callbacks and code after an `await`). Then the *macrotasks* run (`setTimeout`). Run Drill 0 before reading this paragraph if you can.

**Unhandled rejections:** if a promise rejects and nothing `.catch`es it or `await`s it inside a `try`, you get `Uncaught (in promise)`. Calling an async function without awaiting it, which is what `checkSession();` in your `useEffect` does, means any error it throws has nowhere to go **unless the function catches its own errors**.

---

## Concept: what `fetch` actually does

```js
const res = await fetch(url, options);   // Promise<Response>
```

**`fetch` only rejects on network-level failure:** the server is down, DNS fails, CORS blocks the request, or the request is aborted. A **404, 401 or 500 is a successful fetch**: the server answered. You get a normal `Response` back.

That's why the status check is your job:

| Property | What it is |
|---|---|
| `res.ok` | `true` for 200–299 |
| `res.status` | the number: 200, 401, 404, 500... |
| `res.json()` | **another promise**. It reads the body stream and parses it, and **rejects** on an empty or invalid body |
| `res.text()` | same, but returns a raw string (never fails to parse) |

The body can only be read **once**. Calling `.json()` and then `.text()` throws "body already used".

**The rule:** check `ok`/`status` first, then decide whether to read the body. Never call `.json()` on a response whose status you haven't checked.

**STEMple's status codes right now:**

| Endpoint | Case | Status | Body |
|---|---|---|---|
| `GET /api/me` | logged in | 200 | `{ name, authorities }` JSON |
| `GET /api/me` | not logged in | 401 | **empty** |
| `POST /login` | bad creds | 401 | (malformed) JSON. Fixed in Lesson 5 |
| `GET /api/notecards/1` | — | 200 | NoteCard JSON |
| `GET /api/notecards/2` | no such route | 404 | Spring's default error JSON |
| anything | backend down | — | `fetch` **rejects** with `TypeError: Failed to fetch` |

---

## Gotchas

- **CORS failures look like network failures.** `fetch` rejects with an unhelpful `TypeError`. The real reason is only shown in the console and the Network tab.
- **StrictMode runs effects twice in dev,** so you'll see two `/api/me` requests in the Network tab. That's expected, and Lesson 11 covers it.
- **`useEffect` callbacks can't be `async`,** because the effect must return nothing or a cleanup function, not a promise. That's why you define an inner async function and call it, which is what you already do.
- **`throw` inside `catch` without handling it upstream** just moves the unhandled rejection somewhere else. Decide *who* owns each failure: the service turns failures into errors, and the component turns errors into UI.

---

## The PR: `lesson/01-fetch-status`

Before you branch, commit your current WIP on `main` (the Navbar move, NoteService, etc.) so this diff only shows Lesson 1 work.

**Scope:** `ProtectedRoute.tsx`, `NoteService.ts`, `Notes.tsx` (only the `getNote` handler). Don't redesign the return types yet. Typed result objects are Lesson 2.

**Acceptance criteria**
1. `ProtectedRoute` **always leaves the loading state**. Verify all three cases by hand:
   - logged in → page renders with the Navbar
   - logged out (clear cookies) → redirects to `/login`
   - backend stopped → doesn't hang (redirect to `/login` is fine for now)
2. The status is checked **before** the body is read. `.json()` is only called on an ok response.
3. No `Uncaught (in promise)` in the console in any of the three cases.
4. `NoteService.getNoteCard` checks `response.ok`. On failure it throws an `Error` whose message includes the status code. Remove the pointless `return await`.
5. `Notes.tsx`'s `getNote` handles that thrown error and shows a short message on the page instead of failing silently. To test it, temporarily point the URL at `/api/notecards/2` and you'll get a 404.
6. `npm run build` and `npm run lint` pass.
7. All drills in `drills/01.js` print PASS, and you wrote down your Drill 0 prediction before running it.

**Stretch (optional)**
- Write `checkSession` once with a `.then/.catch` chain, then convert it to `async/await`, and commit both versions so the diff shows the change.
- Separate the "backend is down" state from the "not logged in" state in `ProtectedRoute` and show a different message for each. (Lesson 2 makes this cleaner.)

**When you're done:** tell me the branch name and I'll review `git diff main...lesson/01-fetch-status`.
