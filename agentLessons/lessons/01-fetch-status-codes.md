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

Node's classic convention is **error-first**: the callback receives `(err, data)`. If something went wrong, `err` is an `Error` and `data` is empty. Otherwise `err` is `null`.

**The function you call decides what your callback receives.** Your callback's parameters are just the names you give those arguments. If `getUserCb` calls `callback(null, user)` and you write `(err) => ...`, the `user` is still passed, but you have no name to reach it by, so it's lost. To find out what a callback receives, look at how the function calls it.

The result only exists **inside the callback**. The function itself returns `undefined`:

```js
const user = getUserCb(1, cb);   // ❌ user is undefined; the data isn't here yet

getUserCb(1, (err, user) => {    // ✅ the data arrives here, later
  if (err) { console.error(err); return; }   // return = stop, don't fall through
  console.log(user.name);
});
```

**Doing two things in sequence:** step 2 needs to wait for step 1, and step 1's result only exists inside its callback. So step 2's call goes **inside** step 1's callback:

```js
function loadProfile(userId, done) {
  getUserCb(userId, (err, user) => {
    if (err) return done(err);                 // pass the failure up and stop
    getSettingsCb(user.id, (err, settings) => {
      if (err) return done(err);
      done(null, { user, settings });          // `user` is still visible here (closure)
    });
  });
}
```

Notice three things:
- **Error checks.** Each level has its own error check.
- **Closure.** The inner callback can still see `user`, because it was defined inside the outer one. That's a closure.
- **Nesting.** The code drifts right with each step. Five steps gets you "callback hell", and that's the problem promises solve.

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

**Failures travel down the chain.** A rejection skips every `.then` after it until it reaches a `.catch`. If there's no `.catch`, the promise the chain returns rejects with that same error, and the caller gets the failure. That's how a service "lets the rejection reach the caller": it just doesn't catch.

```js
function getUserName(id) {
  return getUser(id).then((user) => user.name);   // no .catch here, on purpose
}
getUserName(99).catch((e) => console.error(e));    // getUser's Error lands here
```

#### Pass a function, don't call one
`.then`, `.catch`, `setTimeout` and every callback API want a **function** that they will call later:

```js
p.then(getPosts(1))         // ❌ calls getPosts NOW and passes its result (a promise) to .then
p.then(() => getPosts(1))   // ✅ passes a function; .then calls it after p fulfills
```

`.then` silently ignores anything that isn't a function. So the ❌ version doesn't crash. It just runs at the wrong time and the chain skips that step. The same rule applies to `.catch(e) { ... }`: that isn't syntax. Write `.catch((e) => { ... })`.

#### Keeping an earlier value in a chain
Each `.then` only receives the previous step's value. If the last step needs the results of two earlier steps, nest one `.then` inside the other so a closure keeps the first value:

```js
function loadProfile(userId) {
  return getUser(userId).then((user) =>
    getSettings(user.id).then((settings) => ({ user, settings }))
  );
}
```

Also note the `return` at the start. If you don't return the chain, the caller gets `undefined` instead of a promise.

#### Building your own promise
`new Promise(executor)` runs `executor(resolve, reject)` **immediately**. You start the slow work there, and you call `resolve(value)` or `reject(error)` once the result is ready. That's usually **inside a callback**:

```js
function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(`waited ${ms}ms`), ms);   // resolve when the timer fires
  });
}
wait(100).then((msg) => console.log(msg));
```

To wrap an **error-first** callback API, do the same thing. Inside the callback, call `reject(err)` if there's an error and `resolve(data)` otherwise. Pass along the real `Error` object and the real data, not strings you make up. That's Drill 2.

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

With `await`, the "keep an earlier value" problem goes away. Each result is just a variable:

```js
const user = await getUser(1);              // name on the left, promise on the right
const settings = await getSettings(user.id);
return { user, settings };
```

**Inside `try`, you must `await`.** `try/catch` only catches a rejection while the function is paused on an `await` inside the `try` block:

```js
try { return getUser(1); }        // ❌ hands back the promise unawaited; a rejection skips your catch
try { return await getUser(1); }  // ✅ the rejection is thrown here, so catch runs
```

So the earlier rule "`return await` is pointless" has an exception. It's pointless on a value that isn't a promise, as in `NoteService.ts`, and **required** when you're inside a `try` and want the `catch` to handle the rejection.

**Where to use `try/catch`:** only catch where you can actually *do something* about the error, like returning a fallback such as `null` or showing a message. If you catch an error, log it, and return nothing, the caller receives `undefined` and thinks everything worked. Otherwise, let the rejection reach the caller.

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

**`ok` doesn't mean "has a JSON body".** Two cases the happy path forgets:
- **204 No Content** is `ok`, but there's no body, so `.json()` throws. DELETE endpoints often return 204. Check `res.status === 204` before reading the body and return something deliberate, like `null`.
- **A 200 with a non-JSON body.** A proxy or misconfigured server can send an HTML error page with a 200 status. `.json()` rejects. That's correct: don't catch it and return junk. Let it reject so the caller knows something is wrong.

```js
async function getSettings() {
  const res = await fetch("/api/settings");
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  if (res.status === 204) return null;      // ok, but nothing to parse
  return res.json();                        // rejects if the body isn't JSON
}
```

**Throwing your own error.** Inside an `async` function, `throw` rejects the returned promise. Use a template literal to include the status code:

```js
if (!res.ok) throw new Error(`Request failed: ${res.status}`);
```

Because of the `throw`, you don't need an `else` after it. The function stops there.

---

## Drill map

| Drill | Reread |
|---|---|
| 0 | Event-loop ordering |
| 1 | Callbacks → *Doing two things in sequence* |
| 2 | *Building your own promise*, *Pass a function*, *Keeping an earlier value* |
| 3 | async/await, *Where to use try/catch* |
| 2, 3 (failure checks) | *Failures travel down the chain*, *Where to use try/catch* |
| 4 | What `fetch` actually does, *`ok` doesn't mean "has a JSON body"*, *Throwing your own error* |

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
8. The **Break it** table below is filled in and committed with the PR.

**Break it**

Code that works when everything goes right is the easy half. For each row, **write the Expected column first**, before you trigger anything, the same way you predicted Drill 0. Then cause the failure and write down what actually happened. If the two don't match, that's either a bug or a gap in your model, and either one is worth finding. Copy this table into the PR description, or into `agentLessons/breakit/01.md` on your branch.

| # | Failure | How to cause it | Expected (write first) | What you saw |
|---|---|---|---|---|
| 1 | Not logged in | Clear cookies, go to `/dashboard` | | |
| 2 | Backend down | Stop Spring, reload `/dashboard` | | |
| 3 | Request blocked | DevTools → Network → right-click `/api/me` → *Block request URL*, reload | | |
| 4 | Note doesn't exist | Temporarily point `getNoteCard` at `/api/notecards/2` | | |
| 5 | Backend down on the notes page | Log in, open `/notes`, stop Spring, trigger `getNote` again | | |
| 6 | Backend slow | Put a breakpoint in `UserSessionController`'s `/api/me` handler and reload `/dashboard`. Wait 30s. | | |
| 7 | *Your own:* one failure not listed here | | | |

Row 6 is **observe only**. You can't fix it with this lesson's tools. Note what happens, and it's logged as 01-i for Lesson 3. Not everything you find has to be fixed in this PR, but everything you find has to be either fixed or tracked.

**Stretch (optional)**
- Write `checkSession` once with a `.then/.catch` chain, then convert it to `async/await`, and commit both versions so the diff shows the change.
- Separate the "backend is down" state from the "not logged in" state in `ProtectedRoute` and show a different message for each. (Lesson 2 makes this cleaner.)

**When you're done:** tell me the branch name and I'll review `git diff main...lesson/01-fetch-status`.

---

## Fix it in STEMple

Do the drills first. After that, go to each spot below and fix it with what this lesson taught. The list says **what's wrong** but not how to fix it; that part is yours. Line numbers are from 2026-10-01 and may shift. Each item is also tracked in the Fix list in `PROGRESS.md`.

| # | Where | What's wrong | Reread |
|---|---|---|---|
| 01-a | `frontend/src/pages/globalComponents/ProtectedRoute.tsx:17` (`checkSession`) | `.json()` is called before the status is checked. On a 401 with an empty body it throws. | What `fetch` actually does → *The rule* |
| 01-b | `ProtectedRoute.tsx:18–21` | Only the 200 case sets state. Any other status leaves `sessionLoginBoolean` as `null`, so the page shows "Loading..." forever. | Why this matters in STEMple |
| 01-c | `ProtectedRoute.tsx:24` (`checkSession();`) | Called without `await` and nothing catches its errors. If the backend is down, `sessionLogin` rethrows and you get `Uncaught (in promise)`. | *Unhandled rejections*, *Where to use try/catch* |
| 01-d | `frontend/src/pages/notePage/NoteService.ts:24` | Never checks `response.ok`. A 404 or 500 body gets returned as if it were a `NoteCardInterface`. | *Throwing your own error* |
| 01-e | `NoteService.ts:25` | `return await jsonBody`: `jsonBody` isn't a promise, so the `await` does nothing. | async/await → `await` on a non-promise |
| 01-f | `frontend/src/pages/notePage/Notes.tsx:17` (`getNote`) | When `getNoteCard()` rejects, the error is unhandled and the page shows nothing. | *Where to use try/catch* |

**Flagged for later** (it's a promise bug, but its lesson owns the UI around it):
- **01-g, fix in Lesson 4:** `frontend/src/pages/login/Login.tsx:22` (`handleUserSignIn`). `login()` rethrows when the backend is down, and nothing here catches it. The `else` branch is also empty, so bad credentials fail silently.
- **01-h, fix in Lesson 2:** `ProtectedRoute.tsx`. After this lesson, "backend down" and "not logged in" both redirect to `/login`. An outage isn't a logged-out user: sending them to a login form that can't work hides the real problem. Lesson 2's typed results let you tell the two apart.
- **01-i, fix in Lesson 3:** `UserSessionFunction.ts` `sessionLogin`, and every `fetch` call. A backend that accepts the connection but never answers makes `fetch` wait for minutes (browsers have no short default timeout), so the page sits on "Loading..." again. Break-it row 6 shows it.
