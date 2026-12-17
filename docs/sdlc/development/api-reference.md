# API Reference

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start endpoints -->
| Method | Path | Handler | Source | Summary |
|---|---|---|---|---|
| GET | /auth/me | — | `backend/src/routes/api.ts:151` | — |
| POST | /auth/signin | — | `backend/src/routes/api.ts:73` | — |
| POST | /auth/signout | — | `backend/src/routes/api.ts:114` | — |
| POST | /auth/signup | — | `backend/src/routes/auth.ts:37` | — |
| DELETE | /books/{bookId} | — | `backend/src/routes/api.ts:263` | — |
| PATCH | /books/{bookId} | — | `backend/src/routes/api.ts:250` | — |
| GET | /health | — | `backend/src/app.ts:30` | Liveness probe, and the only handler here that is not a stub. |
| GET | /shelves | — | `backend/src/routes/api.ts:178` | — |
| POST | /shelves | — | `backend/src/routes/api.ts:191` | — |
| DELETE | /shelves/{shelfId} | — | `backend/src/routes/api.ts:209` | — |
| GET | /shelves/{shelfId}/books | — | `backend/src/routes/api.ts:223` | — |
| POST | /shelves/{shelfId}/books | — | `backend/src/routes/api.ts:237` | — |
<!-- sdlc:auto:end endpoints -->

<!-- sdlc:auto:start drift -->
**Designed but missing:**

- DELETE /books/:bookId
- DELETE /shelves/:shelfId
- GET /shelves/:shelfId/books
- PATCH /books/:bookId
- POST /shelves/:shelfId/books

**Code only:**

- DELETE /books/{bookId}
- DELETE /shelves/{shelfId}
- GET /shelves/{shelfId}/books
- PATCH /books/{bookId}
- POST /shelves/{shelfId}/books
<!-- sdlc:auto:end drift -->

<!-- sdlc:auto:start source -->
Generated from commit `5c9a127`
<!-- sdlc:auto:end source -->
