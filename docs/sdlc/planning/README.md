# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### PLAN-EPIC-001 · approved · source: planning:EPIC-001

Users register with email and password, sign in, and sign out; signed-out visitors can only reach the sign-in page.

Sessions and credentials are handled securely. Assumption: authentication is email + password with hashed passwords and no email verification, password reset, or social login (consistent with the no-email constraint). Session security is defined as checkable outcomes; the specific session transport mechanism is left to implementation.

**Related:** US-001, US-002, US-003, US-004, US-005

### PLAN-EPIC-002 · approved · source: planning:EPIC-002

Each user sees and modifies only their own shelves and books.

Any attempt to access another user's shelf or book behaves as if it does not exist.

**Related:** US-006

### PLAN-EPIC-003 · approved · source: planning:EPIC-003

Users create shelves with a name up to 100 characters, unique per user, view their shelf list, and delete shelves.

Deleting a shelf cascade-deletes its books.

**Related:** US-007, US-008, US-009

### PLAN-EPIC-004 · approved · source: planning:EPIC-004

Users add books (required title and author) to a shelf subject to a configurable per-shelf limit, view them newest-first with read status, and toggle or delete them.

Assumption: MAX_BOOKS_PER_SHELF is a config/environment setting defaulting to 50. Editing a book's title or author after creation is out of scope.

**Related:** US-010, US-011, US-012, US-013

### PLAN-EPIC-005 · approved · source: planning:EPIC-005

Cross-cutting delivery assumptions: a responsive, server-rendered web app storing all data in PostgreSQL, free of payment features, with a configurable per-shelf book limit.

Email sending, payments, and file/cover-image uploads are out of scope.

**Related:** US-014, US-015, US-016
<!-- sdlc:auto:end narrative -->
