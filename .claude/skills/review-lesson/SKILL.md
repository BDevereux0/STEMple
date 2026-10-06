---
name: review-lesson
description: Review the user's agentLessons drills or lesson PR for the STEMple frontend course as a tutor — must-fix vs nice-to-have, concept-check questions, no solutions — and log progress. Use when the user asks to review drills, a lesson branch, or a lesson PR.
---

# Review lesson

Argument: lesson number `NN`, optionally `drills` or a branch name. Follow `agentLessons/CLAUDE.md` throughout — **never paste the solution**.

## 1. Find what to review
- Drills: read `agentLessons/drills/NN.js` and run `node agentLessons/drills/NN.js`. Report syntax errors first (they hide every check). Sketches/pseudo-code: review the reasoning, don't fail them for not running.
- PR: `git diff main...lesson/NN-slug` (check `git branch -a` for the name). Check each acceptance criterion in `agentLessons/lessons/NN-*.md`, and **every Fix list item in `PROGRESS.md` whose "Fix after" is this lesson**. That includes items flagged by earlier lessons. Any item still unfixed is a must-fix. Check the **Break it** table: every row needs both Expected and What you saw filled in, and any row where they disagree must be fixed or logged in the Fix list. A missing row or an empty column is a must-fix. From Lesson 06 on, each row needs a test. Run `npm run build` and `npm run lint` in `frontend/` if they're in the criteria.

## 2. Write the review
- Open with one line on where we are (lesson, what's done).
- If several mistakes share one root misunderstanding, name it first — it's the real lesson.
- Per drill / file: **Must-fix** (wrong behavior, spec violations, failing criteria) and **Nice-to-have** (style, naming). Point to the line and explain *why* it's wrong; give at most a nudge-level hint toward the fix.
- If the user couldn't have known something from the reading, say so plainly and fix the reading (see `/new-lesson` step 4) instead of treating it as their mistake.
- End with **2–3 concept checks**, at least one about JS and one tied to STEMple. At least one is a "what happens if X fails here?" question about the user's own code.

## 3. Log progress (only when the lesson's PR is merged or the user says it's done)
Update `agentLessons/PROGRESS.md`: set the status, mark fixed Fix list items ✅ with the branch name, and add a Log entry `date · lesson · learned · shaky · deferred`. "Shaky" items feed the next lesson's reading.
