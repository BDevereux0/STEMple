# STEMple Frontend Learning — Progress

**Loop:** read `lessons/NN-*.md` → do `drills/NN.js` (`node agentLessons/drills/NN.js`) → PR on `lesson/NN-*` branch → Claude reviews `git diff main...branch` → merge → log here.

| # | Lesson | JS folded in | Status |
|---|---|---|---|
| 1 | fetch & status codes | callbacks → promises → async/await | 🛠 drills in progress |
| 2 | Typing API boundaries (authService) | objects, modules | |
| 3 | API client layer | spread/rest, destructuring defaults, closures | |
| 4 | Forms & login UX | destructuring, computed keys + spread | |
| 5 | Real authorization (Spring Security, logout) | async/await ↻, modules ↻ | |
| 6 | Testing foundations (Vitest + RTL) | callbacks ↻, closures ↻ | |
| 7 | Routing deeper (`/notes/:id`, layout routes) | arrays/objects ↻ | |
| 8 | CSS layout (box model, flex, grid) | — | |
| 9 | Creating data (POST, DTOs) | immutable arrays, JSON | |
| 10 | Lists, keys & derived state | map / filter / reduce | |
| 11 | Custom hooks & effect cleanup | closures in depth, `Promise.all` | |
| 12 | Context (`useAuth`) | modules ↻ | |
| 13 | Update/Delete & CORS | immutable updates ↻ | |
| 14 | Composition & error boundaries | rest props | |
| 15 | Responsive & polish CSS | — | |
| 16 | Performance basics | reference equality | |
| 17 | Tooling capstone | ESM vs CommonJS | |

## Next session
<!-- Overwritten at the end of each session. -->
- **2026-10-01:** Lesson 01. Drill 0 ✅ (prediction written), Drill 1 ✅ (missed at first that the callback's 2nd param receives the note; reading patched). **Next:** Drill 2. Start with *Building your own promise*.
- **Open question for the user:** trace `checkSession` in `ProtectedRoute.tsx` for 200 vs. 401 and say whether `setSessionLoginBoolean` is called in each case. Answer it before starting Fix list item 01-b.
- **Deferred concept check:** "who decides what `.then((user) => …)` receives?" Ask it after Drill 2.

## Fix list
<!-- Spots in STEMple that misuse a lesson's concepts. The lesson's "Fix it in STEMple" section has details.
     Status: ⬜ open · ✅ fixed (with PR/branch). Items flagged for a later lesson stay ⬜ until that lesson. -->
| ID | Fix after | Where | Problem | Status |
|---|---|---|---|---|
| 01-a | L1 | `ProtectedRoute.tsx` `checkSession` | `.json()` before status check | ⬜ |
| 01-b | L1 | `ProtectedRoute.tsx` `checkSession` | non-200 never leaves loading | ⬜ |
| 01-c | L1 | `ProtectedRoute.tsx` `checkSession();` | unhandled rejection when backend down | ⬜ |
| 01-d | L1 | `NoteService.ts` `getNoteCard` | no `response.ok` check | ⬜ |
| 01-e | L1 | `NoteService.ts` `getNoteCard` | pointless `return await` | ⬜ |
| 01-f | L1 | `Notes.tsx` `getNote` | rejection unhandled, no error UI | ⬜ |
| 01-g | L4 | `Login.tsx` `handleUserSignIn` | unhandled rejection; empty `else` on bad creds | ⬜ |

## Log
<!-- One entry per merged lesson: date · lesson · learned · shaky · deferred -->
