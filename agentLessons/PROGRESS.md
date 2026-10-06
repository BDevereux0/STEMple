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
- **2026-10-02:** Added sad-path coverage. New auto-checks: Drill 1 (note 2 fails → `done(err)` once; already passes), Drills 2b/3a (rejection reaches caller), Drill 4 (204, 200 with HTML body, 500). Reading gained *Failures travel down the chain* and *`ok` doesn't mean "has a JSON body"*. PR now has a **Break it** table (criterion 8). New Fix list items 01-h, 01-i.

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
| 01-h | L2 | `ProtectedRoute.tsx` | backend outage treated as "not logged in" (redirects to `/login`) | ⬜ |
| 01-i | L3 | `UserSessionFunction.ts` `sessionLogin` + all `fetch` calls | no timeout: a hung backend leaves the page loading for minutes | ⬜ |

## Break-it backlog
<!-- Failure modes each lesson's PR "Break it" table must include, on top of whatever the app scan finds.
     /new-lesson pulls these in; from L6 on, every Break-it row also becomes an automated test. -->
| Lesson | Failure modes to break |
|---|---|
| L2 | `/api/me` returns the wrong shape (e.g. no `name`): runtime data vs. compile-time types. Outage vs. logged out (01-h). |
| L3 | Request that never answers → timeout via `AbortController` (01-i). Base URL wrong / env var missing. |
| L4 | Bad credentials, empty fields, double-click Submit, backend down during login (01-g). |
| L5 | Session expires mid-use (401 on a later call, not just the route guard). 401 vs. 403. Logout, then Back button. |
| L6 | Convert every earlier Break-it row into a Vitest/RTL test. |
| L7 | `/notes/abc` (non-numeric id), `/notes/999` (doesn't exist), deep link to `/notes/1` while logged out (do you come back after login?), browser Back/Forward mid-load. |
| L8 | Very long words/titles overflowing a card, an empty container, zoom to 200%. |
| L9 | POST rejected with 400 + validation errors. Double-submit creates two notes. |
| L10 | Zero notes, one note, a very long note. |
| L11 | Fast switching between notes (stale response overwrites newer one). Leaving the page mid-request. |
| L12 | `useAuth` used outside its provider. Logout in one tab while another tab is open. Stale user data after logging in as someone else. |
| L13 | DELETE returns 204. Optimistic update fails and must roll back. Two tabs editing the same note. |
| L14 | A component throws while rendering; the app doesn't go blank. |
| L15 | Phone width (320px), landscape, keyboard-only navigation, slow images / missing image. |
| L16 | 500+ notes: does typing or filtering lag? Measure before and after with the React Profiler. Don't optimize without a number. |
| L17 | Production build with the API base URL env var missing or wrong. Backend on a different origin than in dev (CORS). |

## Log
<!-- One entry per merged lesson: date · lesson · learned · shaky · deferred -->
