// Lesson 01 drills — callbacks → promises → async/await → fetch Responses
// Run: node agentLessons/drills/01.js
// Fill in every TODO. Each drill prints PASS/FAIL (or asks you to predict output).
// Don't look anything up for Drill 0 — guess first, then run it.

const pass = (name, ok) => console.log(`${ok ? "PASS" : "FAIL"}  ${name}`);

// A fake "database" call in old-school callback style: (error, data) => ...
function getNoteCb(id, callback) {
  setTimeout(() => {
    if (id < 1) callback(new Error(`no note ${id}`), null);
    else callback(null, { id, front: `front ${id}` });
  }, 50);
}

// ─────────────────────────────────────────────────────────────
// Drill 0 — PREDICT the order these lines print, write it here,
// then run the file and compare.
// Labels: start, timeout, then-callback, inside-async, after-await, after-call
// My prediction (in order): TODO
// ─────────────────────────────────────────────────────────────
async function drill0() {
  console.log("start");
  setTimeout(() => console.log("timeout"), 0);
  Promise.resolve().then(() => console.log("then-callback"));
  const p = (async () => {
    console.log("inside-async");
    await null;
    console.log("after-await");
  })();
  console.log("after-call");
  console.log("  typeof p:", p instanceof Promise ? "Promise" : typeof p);
  await new Promise((r) => setTimeout(r, 10)); // let everything flush
}

// ─────────────────────────────────────────────────────────────
// Drill 1 — Callbacks. Get note 1, THEN note 2 (sequentially),
// then call done(null, [note1, note2]). If either errors, call done(err).
// Notice how the nesting feels — that's the motivation for promises.
// ─────────────────────────────────────────────────────────────
function getTwoNotesCb(done) {
  // TODO
}

// ─────────────────────────────────────────────────────────────
// Drill 2 — Promisify. Wrap getNoteCb so it returns a Promise
// that resolves with the note or rejects with the error.
// Then write getTwoNotesThen using a .then() chain (no async/await).
// ─────────────────────────────────────────────────────────────
function getNote(id) {
  // TODO: return new Promise((resolve, reject) => { ... })
}

function getTwoNotesThen() {
  // TODO: return getNote(1).then(...)...
}

// ─────────────────────────────────────────────────────────────
// Drill 3 — async/await. Same thing, with await.
// Then: getNoteOrNull(id) must NEVER reject — on error it returns null.
// ─────────────────────────────────────────────────────────────
async function getTwoNotesAwait() {
  // TODO
}

async function getNoteOrNull(id) {
  // TODO: try/catch
}

// ─────────────────────────────────────────────────────────────
// Drill 4 — Real fetch Responses (Node has the same Response class
// browsers do). loadJson(response) must:
//   - return the parsed body when response.ok
//   - throw an Error whose message includes the status code otherwise
//   - NEVER call response.json() on a non-ok response
// ─────────────────────────────────────────────────────────────
async function loadJson(response) {
  // TODO
}

// ─────────────────────────────────────────────────────────────
// Checks — don't edit below
// ─────────────────────────────────────────────────────────────
async function main() {
  console.log("── Drill 0 ──");
  await drill0();

  console.log("── Drill 1 ──");
  await new Promise((resolve) => {
    let called = false;
    const r = getTwoNotesCb((err, notes) => {
      called = true;
      pass("callbacks: two notes in order", !err && notes?.[0]?.id === 1 && notes?.[1]?.id === 2);
      resolve();
    });
    setTimeout(() => { if (!called) { pass("callbacks: done was called", false); resolve(); } }, 300);
  });

  console.log("── Drill 2 ──");
  try {
    const p = getNote(1);
    pass("getNote returns a Promise", p instanceof Promise);
    pass("getNote resolves note", (await p)?.id === 1);
    await getNote(0).then(
      () => pass("getNote(0) rejects", false),
      (e) => pass("getNote(0) rejects with Error", e instanceof Error)
    );
    const two = await getTwoNotesThen();
    pass(".then chain: two notes", two?.[0]?.id === 1 && two?.[1]?.id === 2);
  } catch (e) { pass(`drill 2 threw: ${e.message}`, false); }

  console.log("── Drill 3 ──");
  try {
    const two = await getTwoNotesAwait();
    pass("await: two notes", two?.[0]?.id === 1 && two?.[1]?.id === 2);
    pass("getNoteOrNull(1) -> note", (await getNoteOrNull(1))?.id === 1);
    pass("getNoteOrNull(0) -> null", (await getNoteOrNull(0)) === null);
  } catch (e) { pass(`drill 3 threw: ${e.message}`, false); }

  console.log("── Drill 4 ──");
  const ok = new Response(JSON.stringify({ id: 1, back: "hi" }), { status: 200 });
  const empty401 = new Response("", { status: 401 });
  const json404 = new Response(JSON.stringify({ error: "Not Found" }), { status: 404 });
  let jsonCalled = false;
  empty401.json = () => { jsonCalled = true; return Promise.reject(new SyntaxError("Unexpected end of JSON input")); };
  try {
    pass("200 -> parsed body", (await loadJson(ok))?.back === "hi");
  } catch (e) { pass(`200 threw: ${e.message}`, false); }
  for (const [label, res, code] of [["empty 401", empty401, "401"], ["404", json404, "404"]]) {
    try {
      await loadJson(res);
      pass(`${label} -> throws`, false);
    } catch (e) {
      pass(`${label} -> throws Error mentioning ${code}`, e instanceof Error && e.message.includes(code));
    }
  }
  pass("never called .json() on the 401", !jsonCalled);
}

main();
