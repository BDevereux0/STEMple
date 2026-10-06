// Lesson 01 drills — callbacks → promises → async/await → fetch Responses
// Run: node agentLessons/drills/01.js
// Fill in every TODO. Each drill prints PASS/FAIL (or asks you to predict output).
// Don't look anything up for Drill 0 — guess first, then run it.

const pass = (name, ok) => console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);

// A fake "database" call in old-school callback style: (error, data) => ...
// The checks add ids to `failIds` to make a lookup fail partway through a sequence.
const failIds = new Set();
function getNoteCb(id, callback) {
  setTimeout(() => {
    if (id < 1 || failIds.has(id)) callback(new Error(`no note ${id}`), null);
    else callback(null, { id, front: `front ${id}` });
  }, 50);
}

// ─────────────────────────────────────────────────────────────
// Drill 0 — PREDICT the order these lines print, write it here,
// then run the file and compare.
// Labels: start, timeout, then-callback, inside-async, after-await, after-call
// My prediction (in order):
// start -> after-call -> inside-async -> after-await -> then-callback -> timeout
// Actual order: (1)start -> (2)inside-async -> (3)after-call -> 
//(4)typeof p: promise -> (5)then-callback -> (6)after-await -> timeout
// ─────────────────────────────────────────────────────────────
async function drill0() {
  console.log("start");                                                 //synchronous call(1)
  setTimeout(() => console.log("timeout"), 0);                          //(7) macrotask
  Promise.resolve().then(() => console.log("then-callback"));           //(5) microtask
  const p = (async () => {                                              //sychronous call(2)
    console.log("inside-async");
    await null;                                                         // Schedules continution as microtask
    console.log("after-await");                                         //(6) microtsk 
  })();
  console.log("after-call");                                            //synchronous call(3)
  console.log("  typeof p:", p instanceof Promise ? "Promise" : typeof p); //(4) synchronous
  await new Promise((r) => setTimeout(r, 10)); // let everything flush
}

// ─────────────────────────────────────────────────────────────
// Drill 1 — Callbacks.  Reread: "Callbacks → Doing two things in sequence"
// Using ONLY getNoteCb (no promises, no async/await):
//   - get note 1, and only after it arrives, get note 2
//   - on success call done(null, [note1, note2])
//   - if either call errors, call done(err) exactly once and stop
//     (checked: note 2 fails after note 1 succeeded)
// Notice how the nesting feels — that's the motivation for promises.
// ─────────────────────────────────────────────────────────────
function getTwoNotesCb(done) {
    getNoteCb(1, (err, note1) => {
      if (err) return done(err);
      getNoteCb(2, (err, note2) => {
        if (err) return done(err);
        done(null,[note1, note2])
      });
    });
}

// ─────────────────────────────────────────────────────────────
// Drill 2 — Promises.  Reread: "Building your own promise",
// "Pass a function, don't call one", "Keeping an earlier value in a chain"
// 2a. getNote(id): wrap getNoteCb in a Promise that resolves with the
//     note object or rejects with the Error that getNoteCb gave you.
// 2b. getTwoNotesThen(): use getNote and a .then() chain (no async/await)
//     to return a Promise of [note1, note2], fetched one after the other.
//     If either lookup fails, the returned Promise rejects with that Error.
// ─────────────────────────────────────────────────────────────
function getNote(id) {
  // TODO
}

function getTwoNotesThen() {
  // TODO
}

// ─────────────────────────────────────────────────────────────
// Drill 3 — async/await.  Reread: "async/await", "Inside try, you must
// await", "Where to use try/catch"
// 3a. getTwoNotesAwait(): same result as 2b, written with await.
//     If a lookup fails, let the rejection reach the caller (checked).
// 3b. getNoteOrNull(id): resolves with the note, or with null on error.
//     It must NEVER reject.
// ─────────────────────────────────────────────────────────────
async function getTwoNotesAwait() {
  // TODO
}

async function getNoteOrNull(id) {
  // TODO
}

// ─────────────────────────────────────────────────────────────
// Drill 4 — fetch Responses.  Reread: "What fetch actually does",
// "Throwing your own error"
// Node has the same Response class browsers do. loadJson(response) must:
//   - resolve with the parsed body when response.ok
//   - resolve with null on 204 No Content (ok, but there is no body to parse)
//   - otherwise throw an Error whose message includes the status code
//   - NEVER call response.json() on a non-ok response or a 204
//   - if an ok response's body isn't valid JSON, reject (don't resolve with junk)
// ─────────────────────────────────────────────────────────────
async function loadJson(response) {
  // TODO
}

// ─────────────────────────────────────────────────────────────
// Checks — don't edit below
// ─────────────────────────────────────────────────────────────
const withTimeout = (p, ms = 500) =>
  Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timed out")), ms))]);

async function check(name, fn) {
  try { pass(name, await withTimeout(Promise.resolve().then(fn))); }
  catch (e) { pass(`${name} (threw: ${e.message})`, false); }
  finally { failIds.clear(); }
}

// Resolves true if `p` rejects with an Error, false if it fulfills.
const rejectsWithError = (p) => p.then(() => false, (e) => e instanceof Error);

async function main() {
  console.log("── Drill 0 ──");
  await drill0();

  console.log("── Drill 1 ──");
  await check("callbacks: done(null, [note1, note2])", () =>
    new Promise((resolve) => {
      getTwoNotesCb((err, notes) => resolve(!err && notes?.[0]?.id === 1 && notes?.[1]?.id === 2));
    })
  );
  await check("callbacks: note 2 fails -> done(err) called exactly once", () =>
    new Promise((resolve) => {
      failIds.add(2);
      const calls = [];
      getTwoNotesCb((...args) => calls.push(args));
      setTimeout(() => resolve(calls.length === 1 && calls[0][0] instanceof Error), 200);
    })
  );

  console.log("── Drill 2 ──");
  await check("getNote returns a Promise", () => getNote(1) instanceof Promise);
  await check("getNote(1) resolves with note 1", async () => (await getNote(1))?.id === 1);
  await check("getNote(0) rejects with an Error", () =>
    getNote(0).then(() => false, (e) => e instanceof Error)
  );
  await check(".then chain: [note1, note2]", async () => {
    const p = getTwoNotesThen();
    if (!(p instanceof Promise)) throw new Error("getTwoNotesThen must return a Promise");
    const two = await p;
    return two?.[0]?.id === 1 && two?.[1]?.id === 2;
  });
  await check(".then chain: note 2 fails -> rejects with an Error", () => {
    failIds.add(2);
    return rejectsWithError(Promise.resolve().then(getTwoNotesThen));
  });

  console.log("── Drill 3 ──");
  await check("await: [note1, note2]", async () => {
    const two = await getTwoNotesAwait();
    return two?.[0]?.id === 1 && two?.[1]?.id === 2;
  });
  await check("await: note 2 fails -> rejects with an Error", () => {
    failIds.add(2);
    return rejectsWithError(getTwoNotesAwait());
  });
  await check("getNoteOrNull(1) -> note", async () => (await getNoteOrNull(1))?.id === 1);
  await check("getNoteOrNull(0) -> null (no rejection)", async () => (await getNoteOrNull(0)) === null);

  console.log("── Drill 4 ──");
  await check("200 -> parsed body", async () => {
    const ok = new Response(JSON.stringify({ id: 1, back: "hi" }), { status: 200 });
    return (await loadJson(ok))?.back === "hi";
  });
  await check("204 -> null, without calling .json()", async () => {
    const res = new Response(null, { status: 204 });
    let jsonCalled = false;
    res.json = () => { jsonCalled = true; return Promise.reject(new SyntaxError("Unexpected end of JSON input")); };
    return (await loadJson(res)) === null && !jsonCalled;
  });
  await check("200 with an HTML body -> rejects with an Error", () =>
    rejectsWithError(Promise.resolve().then(() =>
      loadJson(new Response("<html>Bad Gateway</html>", { status: 200 }))
    ))
  );
  for (const [label, status, body] of [
    ["empty 401", 401, ""],
    ["404", 404, JSON.stringify({ error: "Not Found" })],
    ["500", 500, JSON.stringify({ error: "Internal Server Error" })],
  ]) {
    await check(`${label} -> throws Error mentioning ${status}, without calling .json()`, async () => {
      const res = new Response(body, { status });
      let jsonCalled = false;
      res.json = () => { jsonCalled = true; return Promise.reject(new SyntaxError("Unexpected end of JSON input")); };
      try {
        await loadJson(res);
        return false;
      } catch (e) {
        return e instanceof Error && e.message.includes(String(status)) && !jsonCalled;
      }
    });
  }
}

main();
