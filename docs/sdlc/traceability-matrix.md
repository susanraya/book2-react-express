# Traceability Matrix

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start legend -->
Built from recorded links, not written by a model: requirement key → plan item (`source_stable_key`) → development ticket (`stable_key`) → the ticket's test steps → the last live deployment that started after the work finished. **AC tests** counts the story's acceptance criteria that have a test case, and those whose test cases all passed in the latest finished E2E run. **Tests** counts the tests written for the story, and **Result** how many last passed, how many failed and when, as of this page's generation; the Documentation tab shows them live.
<!-- sdlc:auto:end legend -->

<!-- sdlc:auto:start matrix -->
| Requirement | Epic | Title | Plan items | Sprint | Design | Code | Commits | Ticket | Test step | Tests | Result | AC tests | Deployed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| US-001 | EPIC-001 | Sign up with email and password | US-001 | 1 | POST /auth/signup, api, db, users | backend/src/api-models.ts, backend/src/app.ts, backend/src/auth/service.ts, backend/src/errors.ts, backend/src/routes/api.ts +29 more | 8ee9da5 | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | eb778b786578 |
| US-002 | EPIC-001 | Sign in | US-002 | 1 | POST /auth/signin, api, db, sessions, users | backend/src/api-models.ts, backend/src/auth/service.ts, backend/src/auth/session.ts, backend/src/errors.ts, backend/src/routes/api.ts +6 more | eccd23d | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | eb778b786578 |
| US-003 | EPIC-001 | Sign out | US-003 | 1 | POST /auth/signout, api, sessions | backend/src/api-models.ts, backend/src/auth/service.ts, backend/src/auth/session.ts, backend/src/routes/api.ts, backend/tests/integration/us003-signout.test.ts +6 more | 20322da | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | eb778b786578 |
| US-004 | EPIC-001 | Signed-out visitors see only the sign-in page | US-004 | 1 | GET /auth/me, api, sessions, web | backend/src/api-models.ts, backend/src/auth/service.ts, backend/src/auth/session.ts, backend/src/errors.ts, backend/src/routes/api.ts +8 more | 196cee4 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | eb778b786578 |
| US-005 | EPIC-001 | Session security outcomes | US-005 | 4 | api, db, sessions, users | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-006 | EPIC-002 | See and change only my own data | US-006 | 4 | api, books, db, shelves | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-007 | EPIC-003 | Create a shelf | US-007 | 2 | POST /shelves, api, db, shelves | backend/src/api-models.ts, backend/src/errors.ts, backend/src/routes/api.ts, backend/src/schema.ts, backend/src/shelves/service.ts +6 more | a896621 | delivered | succeeded | 0 | No tests | 0/4 tested · 0/4 passing | eb778b786578 |
| US-008 | EPIC-003 | View my shelves | US-008 | 2 | GET /shelves, api, shelves, web | backend/src/api-models.ts, backend/src/app.ts, backend/src/routes/api.ts, backend/src/routes/shelves.ts, backend/src/shelves/service.ts +6 more | e4bd073 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | eb778b786578 |
| US-009 | EPIC-003 | Delete a shelf and its books | US-009 | 2 | DELETE /shelves/:shelfId, api, books, db, shelves | backend/src/api-models.ts, backend/src/errors.ts, backend/src/routes/api.ts, backend/src/schema.ts, backend/src/shelves/service.ts +7 more | e4bd073 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | eb778b786578 |
| US-010 | EPIC-004 | Add a book to a shelf | US-010 | 3 | POST /shelves/:shelfId/books, api, books, db | — | — | not started | not run | 0 | No tests | 0/3 tested · 0/3 passing | — |
| US-011 | EPIC-004 | View books on a shelf newest-first | US-011 | 3 | GET /shelves/:shelfId/books, api, books, web | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-012 | EPIC-004 | Toggle a book between read and not-read | US-012 | 3 | PATCH /books/:bookId, api, books | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-013 | EPIC-004 | Delete a book | US-013 | 3 | DELETE /books/:bookId, api, books | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-014 | EPIC-005 | Responsive web access on desktop and mobile | US-014 | 4 | web | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-015 | EPIC-005 | Configurable per-shelf book limit | US-015 | 4 | api | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-016 | EPIC-005 | Free app with no payment features | US-016 | 4 | web | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
<!-- sdlc:auto:end matrix -->
