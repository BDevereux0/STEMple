---
name: new-lesson
description: Write the next agentLessons reading and drills for the STEMple frontend course, and verify every drill is solvable from the reading alone. Use when the user asks for a new lesson, or to re-check an existing lesson's drills against its reading.
---

# New lesson

Argument: lesson number `NN` (default: the first lesson in `agentLessons/PROGRESS.md` without a status). Follow `agentLessons/CLAUDE.md` throughout.

## 1. Gather context
- Read `agentLessons/PROGRESS.md` (title, JS topics, Log notes on what was shaky or deferred).
- Read the previous lesson's reading so you don't repeat it, and the STEMple files this lesson's PR will touch. Find the real bug or gap that motivates it.
- **Scan the whole app for this lesson's concepts** (grep `frontend/src`, and the backend if relevant). For example, promises: `fetch(`, `.then(`, `async`, `await`, `.json()`. Read every hit and note each misuse with file:line and function. Also pull in any open Fix list items in `PROGRESS.md` marked "Fix after" this lesson.

## 2. Write the reading — `agentLessons/lessons/NN-slug.md`
Use Lesson 01 as the template:
1. **Why this matters in STEMple** — the concrete bug, with file names.
2. **JS fundamentals** — each pattern with a short worked example in a *non-STEMple* domain. Show common wrong versions (❌/✅) where a mistake is likely.
3. **Concept** sections for the framework/web topic.
4. **Gotchas**.
5. **The PR** — branch name, scope, numbered acceptance criteria (include "all drills PASS" and "Break it table filled in"), optional stretch.
   **Break it** table (required): `# · Failure · How to cause it · Expected (write first) · What you saw`. Leave the last two columns blank for the user. Rows: every failure the app scan found for the files this PR touches, plus this lesson's row in the **Break-it backlog** in `PROGRESS.md`. Each "How to cause it" must be concrete and doable in the real app (stop Spring, clear cookies, DevTools *Block request URL* / *Offline* / throttling, a backend breakpoint, a wrong ID). Mark failures this lesson can't fix as "observe only" and add them to the Fix list for the right later lesson. From Lesson 02 on, end with a blank "Your own" row. From Lesson 06 on, add a criterion that each row has an automated test.
6. **Drill map** — table: drill → section(s) to reread.
7. **Fix it in STEMple** — always the last section. A table: ID (`NN-a`, `NN-b`, …) · where (file:line + function, dated) · what's wrong (the symptom and why, **never the fix**) · section to reread. The PR's acceptance criteria must cover every row. Add a "Flagged for later" list for misuses that belong to a later lesson. If the app has nothing to fix, write one line saying so.
   Add every row, including the flagged ones, to the **Fix list** in `PROGRESS.md` as ⬜ with "Fix after" set to the right lesson.

## 3. Write the drills — `agentLessons/drills/NN.js`
- Header with run command. Optional Drill 0 = predict-the-output, no lookup.
- Each drill: a comment spec + a stub with `// TODO` whose body still **parses** (the file must run before the user starts).
- A "Checks — don't edit below" block that prints `PASS`/`FAIL` per requirement.
- **Sad paths are auto-checked.** Every drill has at least one failure-case check (rejection, bad input, empty/odd response, failure partway through a sequence). Never "reviewed by hand". Make fixtures injectable (e.g. a `failIds` set the checks control) so failures can be triggered without changing the user's function signatures.
- Run it: every check should FAIL cleanly (no syntax error, no crash that hides later drills).

## 4. Verify solvability — required, do not skip
1. Copy the drill file to the scratchpad and **solve every drill**. Run it; all checks must PASS. If a check is wrong or ambiguous, fix the check in the real file.
2. **Audit the solution.** List every construct, API, and idea it uses (e.g. `new Promise`, resolving inside a callback, passing vs. calling a function, closures to keep a value, `throw` in async, template literals).
3. For each item, confirm the reading **shows** it with an example — being merely named doesn't count. Assume nothing beyond the user's profile (strong React, still building JS fundamentals) and earlier lessons' readings.
4. Do the same for the **Fix it in STEMple** rows: can each one be fixed using only the reading? Patch any gaps.
5. Patch the reading for every gap, then repeat the audit once.
6. **Delete the scratch solution.** Never show it to the user.

## 5. Finish
- Mark the lesson `📖 reading ready` in `PROGRESS.md`.
- Tell the user, briefly: what the lesson covers, the files, and the audit result (e.g. "solved all 4 drills privately; added examples for X and Y").
