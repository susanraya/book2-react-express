# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Covers individual registration, sign-in, sign-out, and restricting signed-out visitors to the sign-in page, with secure handling of sessions and credentials.

Goal: users register with email and password, sign in, and sign out; signed-out visitors can reach only the sign-in page. Assumption stated in input: authentication is email + password, passwords stored hashed, no email verification, password reset, or social login (consistent with the no-email constraint). Session security is defined by checkable outcomes; the specific session transport mechanism is left to implementation.

**Related:** US-001, US-002, US-003, US-004, US-005

### EPIC-002 · approved · source: planning:EPIC-002

Ensures each user sees and modifies only their own shelves and books; another user's data behaves as if it does not exist.

Goal: per-user data isolation across shelves and books. Any attempt to view, modify, or delete another user's shelf or book must respond as 'not found' with no change performed.

**Related:** US-006

### EPIC-003 · approved · source: planning:EPIC-003

Covers shelf creation with per-user unique names up to 100 characters, viewing the shelf list, and shelf deletion with cascading book removal.

Goal: users create shelves (name up to 100 chars, unique per user), view their list of shelves, and delete shelves, with shelf deletion cascade-deleting the shelf's books.

**Related:** US-007, US-008, US-009

### EPIC-004 · approved · source: planning:EPIC-004

Covers adding books to a shelf with required title/author subject to a configurable per-shelf limit, viewing books newest-first with read status, toggling read status, and deleting books.

Goal: book management on a shelf -- add with required title and author (subject to MAX_BOOKS_PER_SHELF), list newest-first with title/author/read status, toggle read/not-read, and delete. Assumption stated in input: MAX_BOOKS_PER_SHELF is a config/environment setting defaulting to 50; editing a book's title or author after creation is explicitly out of scope.

**Related:** US-010, US-011, US-012, US-013

### EPIC-005 · approved · source: planning:EPIC-005

Cross-cutting delivery assumptions: responsive server-rendered web app for desktop and mobile, PostgreSQL-only storage, configurable per-shelf book limit, and no payment or subscription features.

Goal: platform/delivery/configuration concerns -- responsive server-rendered web application usable on desktop and mobile browsers, all data stored in PostgreSQL, no payment or subscription features, configurable per-shelf book limit. Email sending, payments, and file/cover-image uploads are explicitly out of scope.

**Related:** US-014, US-015, US-016

### SPRINT-1 · approved · source: plan:SPRINT-1 v1

Sprint 1 targets the Authentication and Access Control epic with a capacity of 30 points.

Plan v1, approved. Goal: EPIC-001 Authentication and Access Control. Capacity: 30. The input does not explicitly map individual backlog items (e.g. US-001..US-005) to this sprint beyond stating the sprint's epic goal, so no further item assignment is recorded here.

**Related:** EPIC-001

### SPRINT-2 · approved · source: plan:SPRINT-2 v1

Sprint 2 targets the Shelf Management epic with a capacity of 30 points.

Plan v1, approved. Goal: EPIC-003 Shelf Management. Capacity: 30. The input does not explicitly map individual backlog items (e.g. US-007..US-009) to this sprint beyond stating the sprint's epic goal, so no further item assignment is recorded here.

**Related:** EPIC-003

### SPRINT-3 · approved · source: plan:SPRINT-3 v1

Sprint 3 targets the Book Management epic with a capacity of 30 points.

Plan v1, approved. Goal: EPIC-004 Book Management. Capacity: 30. The input does not explicitly map individual backlog items (e.g. US-010..US-013) to this sprint beyond stating the sprint's epic goal, so no further item assignment is recorded here.

**Related:** EPIC-004

### SPRINT-4 · approved · source: plan:SPRINT-4 v1

Sprint 4 targets non-functional requirements and validation work, with a capacity of 30 points.

Plan v1, approved. Goal: Non-functional requirements and validation. Capacity: 30. This goal is not tied to a single epic in the input; it plausibly spans isolation (EPIC-002), session security (US-005), and platform/configuration (EPIC-005) stories, but the input does not explicitly state this mapping, so it is noted rather than asserted as decided.

**Related:** EPIC-002, EPIC-005
<!-- sdlc:auto:end narrative -->
