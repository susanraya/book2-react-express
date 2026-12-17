# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-TECH-STACK · approved · source: requirements:technology-stack

Product owner approved an exact technology stack: React 19 frontend, Express 5 backend, PostgreSQL 16 database, deployed on AWS.

- Backend: Express 5
- Frontend: React 19
- Database: PostgreSQL 16 -- all data stored here; chosen because it enforces unique shelf names per user, cascades shelf-delete to its books, and isolates per-user data at the database level rather than requiring app-level policing.
- Cloud: AWS -- a single small web app with one PostgreSQL database and modest personal traffic runs comfortably here; AWS offers managed PostgreSQL (RDS) so the database host isn't self-maintained, and allows small, low-cost instances given no scale/concurrency demands.
Design must use exactly this stack; no substitutions.

### REQ-SERVICES · approved · source: requirements:technology-stack

The only managed service in use is AWS RDS for PostgreSQL. No other external services (email, payment, file storage) are part of the system.

Cloud: AWS, with RDS providing the managed PostgreSQL instance. No email-sending service, no payment/billing processor, and no file/object storage service are used, consistent with email, payments, and uploads being explicitly out of scope.

### REQ-SCOPE · approved · source: requirements:scope

Scope covers account auth, private per-user shelves/books with a configurable per-shelf limit, and a responsive UI. Renaming shelves, editing book details, email, payments, and uploads are explicitly excluded.

In scope: email/password sign-up, sign-in, sign-out; signed-out visitors restricted to sign-in page; private per-user isolation of shelves and books; create a shelf (name up to 100 chars); unique shelf names per user with 'name is taken' message; delete a shelf with cascade-delete of its books; add a book with required title and author; view shelves and books newest-first with read status; mark a book read/unread; delete a book; per-shelf book limit with 'shelf is full' message; hashed passwords and secure session cookies (no reset, no social login); responsive design for desktop and mobile; configurable MAX_BOOKS_PER_SHELF (default 50); free app, no payment/billing/subscription.
Out of scope: email sending, payments, file/cover-image uploads; renaming a shelf; editing a book's title or author after creation.

### REQ-FEATURE-SIGNIN · approved · source: requirements:functional:sign-in-accounts

Covers account creation, sign-in, sign-out, and restricting unauthenticated visitors to the sign-in/sign-up pages only.

- Create an account: email + password required; sign-up refused if email already registered, or email/password missing, or email malformed, with an explanatory message.
- Sign in: correct email+password signs the user in and routes to their shelves; unknown email or wrong password shows a single generic 'invalid email or password' message.
- Sign out: ends the session and returns the user to the sign-in page.
- Sign-in required for all pages: unauthenticated visitors can only reach sign-in/sign-up; any other page request redirects to sign-in with no shelf or book data shown.

### REQ-FEATURE-SHELVES · approved · source: requirements:functional:shelves

Covers creating, listing, and deleting shelves, including name-length and per-user uniqueness rules.

- Create a shelf: name up to 100 characters; rejects empty name, name over 100 characters, or a name matching an existing shelf of the same user (reports 'name is taken').
- View your shelves: signed-in user sees own shelves by name; empty state invites creation when none exist.
- Delete a shelf and its books: deleting a shelf also removes all of its books and the shelf no longer appears in the list.

### REQ-FEATURE-BOOKS · approved · source: requirements:functional:books

Covers adding, viewing, toggling read status, and deleting books, plus the per-shelf book limit behavior.

- Add a book: requires title and author; starts as not-read; rejects missing title/author; refuses add when shelf is at its book limit, reporting 'shelf is full'.
- View books newest-first: shows title, author, and read status; empty shelf shows a 'no books yet' message.
- Mark a book read or unread: toggles and displays updated status.
- Delete a book: removes it from the shelf; deleting from a full shelf frees space for another book.

### REQ-FEATURE-APPSETTINGS · approved · source: requirements:functional:app-settings

Covers the configurable per-shelf book limit and the app's free, no-billing nature.

- Per-shelf book limit (MAX_BOOKS_PER_SHELF) is set via configuration without code changes, defaulting to 50; reaching the limit triggers the shelf-is-full message.
- Free to use: no payment, billing, or subscription step is ever presented for accounts, shelves, or books.

### NFR-001 · approved · source: requirements:nfr:NFR-001

[privacy] Each user's data is private; access to another user's shelf or book must behave as not found.

A signed-in user can view and change only their own shelves and books. Any attempt to view, add to, toggle, or delete another user's shelf or book responds 'not found' and makes no change.

### NFR-002 · approved · source: requirements:nfr:NFR-002

[security] Passwords must be stored only as a secure hash, never in plain or reversible form.

A user's password is persisted only as a secure hash and never in plain text or any reversible form.

### NFR-003 · approved · source: requirements:nfr:NFR-003

[security] Sessions must expire and sign-out must immediately invalidate the session.

A signed-in session stops being valid once it reaches its expiry, requiring re-sign-in. Signing out immediately ends the session so it can no longer be used to reach that user's data.

### NFR-004 · approved · source: requirements:nfr:NFR-004

[security] Sign-in failures must reveal nothing about which credential was wrong.

When sign-in fails because the email is unknown or the password is wrong, the app shows the same generic 'invalid email or password' message and never reveals which part was wrong.

### NFR-005 · approved · source: requirements:nfr:NFR-005

[compatibility] The app must be usable and responsive on both desktop and mobile browsers.

The web app is responsive so the shelves and books screens stay usable, and every action (create, add, toggle, delete) remains reachable on both desktop and small mobile screens.

### NFR-006 · approved · source: requirements:nfr:NFR-006

[security, accepted risk] No account recovery or social sign-in is provided; this is an accepted limitation.

Authentication is email and password only, with no email verification, password reset, or social login. A user who forgets their password has no recovery path; this risk is accepted.

### NFR-007 · approved · source: requirements:nfr:NFR-007

[scalability, accepted risk] The app is sized only for modest personal use, with no extra scaling provisions.

The app is sized for modest personal usage by individual users with no stated performance, concurrency, or multi-tenant demands, and no extra scaling provisions are made for higher load; this is an accepted limitation.
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start summary -->
**Requirements version:** v1  
**Delivery scope:** lightweight  
**Approved:** 2026-12-17

**Capabilities in scope:** Email and password sign-up, sign-in, and sign-out, Signed-out visitors see only the sign-in page, Private per-user isolation of shelves and books, Create a shelf with a name up to 100 characters, Unique shelf names per user with 'name is taken' message, Delete a shelf and cascade-delete its books, Add a book to a shelf with required title and author, View shelves and their books newest-first with read status, Mark a book read or unread, Delete a book, Per-shelf book limit with 'shelf is full' message, Hashed passwords with secure session cookies, no reset or social login, Responsive web app usable in desktop and mobile browsers, Maximum books per shelf configurable, defaulting to 50, Free app with no payment, billing, or subscription features

**Approved technology stack:**

| Layer | Choice | Rationale |
|---|---|---|
| backend | Express | — |
| cloud | AWS | A single small web app with one PostgreSQL database and modest personal traffic runs comfortably on AWS, which offers a managed PostgreSQL (RDS) so you are not maintaining the database host yourself, and room to stay on small, low-cost instances given there are no scale or concurrency demands. |
| database | PostgreSQL | You stated all data is stored in PostgreSQL, and it fits exactly: it enforces 'no two shelves with the same name per user' with a unique rule, deletes a shelf's books automatically with a cascade rule, and keeps each user's data isolated reliably. These are database guarantees rather than things the app has to police itself. |
| frontend | React | — |
<!-- sdlc:auto:end summary -->

<!-- sdlc:auto:start epics -->
## EPIC-001: Authentication and Access Control

Individual users register with an email and password, sign in, and sign out. Signed-out visitors can only reach the sign-in page. Sessions and credentials are handled securely. Assumption: authentication is email + password with passwords stored hashed and no email verification, password reset, or social login (consistent with the no-email constraint). Session security is stated as checkable outcomes; the specific session transport mechanism is left to implementation.

### US-001: Sign up with email and password

**Priority:** critical

> As a new visitor, I want to create an account with my email and a password, so that I can have my own private bookshelf.

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | I am on the sign-up page and no account exists for my email | I submit a valid email and a password such as <choose-a-password> | my account is created, my password is stored only in hashed form, and I am recognised as a signed-in user |
| AC-002 | an account already exists for the email I enter | I submit the sign-up form | the account is not created and the app tells me the email is already registered |
| AC-003 | I am on the sign-up page | I submit with the email or password missing or the email malformed | the account is not created and the app shows a validation message indicating what is required |

### US-002: Sign in

**Priority:** critical

> As a registered user, I want to sign in with my email and password, so that I can access my shelves and books.

| ID | Given | When | Then |
|---|---|---|---|
| AC-004 | I have a registered account | I submit my correct email and password on the sign-in page | I am signed in and taken to my shelves |
| AC-005 | I am on the sign-in page | I submit an email with a wrong password or an unknown email | I am not signed in and the app shows a generic 'invalid email or password' message without revealing which was wrong |

### US-003: Sign out

**Priority:** high

> As a signed-in user, I want to sign out, so that my session ends and no one using the browser after me can access my bookshelf.

| ID | Given | When | Then |
|---|---|---|---|
| AC-006 | I am signed in | I choose to sign out | my session is ended and I am returned to the sign-in page |
| AC-007 | I have just signed out | I try to open a shelves or books page directly | I am not granted access and I see the sign-in page |

### US-004: Signed-out visitors see only the sign-in page

**Priority:** critical

> As a system owner, I want unauthenticated visitors to be restricted to the sign-in page, so that no bookshelf data is reachable without signing in.

| ID | Given | When | Then |
|---|---|---|---|
| AC-008 | I am not signed in | I request any page other than sign-in or sign-up | I am redirected to the sign-in page and no shelf or book data is shown |
| AC-009 | I am not signed in | I open the application | the only interactive pages available to me are sign-in and sign-up |

### US-005: Session security outcomes

**Priority:** high

> As a user, I want my session and credentials to be protected, so that my account cannot be trivially taken over.

| ID | Given | When | Then |
|---|---|---|---|
| AC-010 | I have an account | my password is stored | it is persisted only as a secure hash and never in plain text or in a reversible form |
| AC-011 | I am signed in | my session reaches its expiry | the session is no longer valid and I must sign in again to continue |
| AC-012 | I am signed in in one place and then sign out | the sign-out completes | that session can no longer be used to access my data |

## EPIC-002: Private Per-User Isolation

Each user sees and modifies only their own shelves and books. Any attempt to access another user's shelf or book behaves as if it does not exist.

### US-006: See and change only my own data

**Priority:** critical

> As a signed-in user, I want my shelves and books kept isolated from other users, so that my bookshelf stays private.

| ID | Given | When | Then |
|---|---|---|---|
| AC-013 | another user owns a shelf | I try to view, delete, or add a book to that shelf | the app responds 'not found' and performs no change |
| AC-014 | another user owns a book | I try to view, toggle its read status, or delete it | the app responds 'not found' and performs no change |
| AC-015 | I am signed in | I view my shelves | only shelves I own are listed and no other user's shelves appear |

## EPIC-003: Shelf Management

Users create shelves with a name of up to 100 characters, with names unique per user, and delete shelves (which cascade-deletes their books). Users can view their list of shelves.

### US-007: Create a shelf

**Priority:** critical

> As a signed-in user, I want to create a shelf with a name, so that I can organise my books.

| ID | Given | When | Then |
|---|---|---|---|
| AC-016 | I am signed in and have no shelf named 'Fiction' | I create a shelf named 'Fiction' | the shelf is created and appears in my list of shelves |
| AC-017 | I already have a shelf named 'Fiction' | I try to create another shelf named 'Fiction' | the shelf is not created and the app reports that the name is taken |
| AC-018 | I am creating a shelf | I submit a name longer than 100 characters | the shelf is not created and the app indicates the name may be at most 100 characters |
| AC-019 | I am creating a shelf | I submit an empty name | the shelf is not created and the app indicates a name is required |

### US-008: View my shelves

**Priority:** high

> As a signed-in user, I want to see a list of my shelves, so that I can choose one to open.

| ID | Given | When | Then |
|---|---|---|---|
| AC-020 | I own one or more shelves | I open the shelves view | I see each of my shelves listed by name |
| AC-021 | I own no shelves | I open the shelves view | I see an empty state inviting me to create a shelf |

### US-009: Delete a shelf and its books

**Priority:** high

> As a signed-in user, I want to delete a shelf, so that I can remove a collection I no longer want.

| ID | Given | When | Then |
|---|---|---|---|
| AC-022 | I own a shelf that contains books | I delete the shelf | the shelf and all of its books are removed and the shelf no longer appears in my list |
| AC-023 | I own an empty shelf | I delete it | the shelf is removed from my list |

## EPIC-004: Book Management

Users add books to a shelf with a required title and author, subject to a configurable per-shelf limit. Books are listed newest-first with title, author, and read status. Users can toggle read/unread and delete books. Assumption: MAX_BOOKS_PER_SHELF is a config/environment setting defaulting to 50. Editing a book's title or author after creation is out of scope.

### US-010: Add a book to a shelf

**Priority:** critical

> As a signed-in user, I want to add a book with a title and author to one of my shelves, so that I can track what I own or want to read.

| ID | Given | When | Then |
|---|---|---|---|
| AC-024 | I own a shelf that is below its book limit | I add a book with a title and an author | the book is added to that shelf and marked not-read by default |
| AC-025 | I am adding a book | I submit with the title or the author missing | the book is not added and the app indicates both title and author are required |
| AC-026 | my shelf already holds MAX_BOOKS_PER_SHELF books | I try to add another book | the book is not added and the app reports that the shelf is full |

### US-011: View books on a shelf newest-first

**Priority:** high

> As a signed-in user, I want to see the books on a shelf newest-first with their read status, so that I can review my collection.

| ID | Given | When | Then |
|---|---|---|---|
| AC-027 | I open a shelf that contains books | the books are listed | they appear newest-added first, each showing title, author, and whether it is read or not-read |
| AC-028 | I open a shelf that contains no books | the books are listed | I see an empty state indicating the shelf has no books yet |

### US-012: Toggle a book between read and not-read

**Priority:** medium

> As a signed-in user, I want to mark a book read or not-read, so that I can keep track of what I have read.

| ID | Given | When | Then |
|---|---|---|---|
| AC-029 | a book on my shelf is marked not-read | I mark it read | its status changes to read and the new status is shown |
| AC-030 | a book on my shelf is marked read | I mark it not-read | its status changes to not-read and the new status is shown |

### US-013: Delete a book

**Priority:** medium

> As a signed-in user, I want to delete a book from a shelf, so that I can remove entries I no longer want.

| ID | Given | When | Then |
|---|---|---|---|
| AC-031 | a book exists on my shelf | I delete it | the book is removed and no longer appears in the shelf's list |
| AC-032 | a shelf was at its book limit | I delete a book from it | the shelf is below the limit and I can add a new book again |

## EPIC-005: Platform, Delivery and Configuration

Cross-cutting delivery assumptions: the app is a responsive server-rendered web application usable in desktop and mobile browsers, with all data stored in PostgreSQL, free of any payment or subscription features, and with a configurable per-shelf book limit. Email sending, payments, and file/cover-image uploads are out of scope.

### US-014: Responsive web access on desktop and mobile

**Priority:** medium

> As a user, I want to use the app in a desktop or mobile browser, so that I can manage my bookshelf from whatever device I have.

| ID | Given | When | Then |
|---|---|---|---|
| AC-033 | I open the app in a desktop browser | I use the shelves and books screens | the layout is usable and all actions (create, add, toggle, delete) are reachable |
| AC-034 | I open the app in a mobile browser | I use the shelves and books screens | the layout adapts to the small screen and all actions remain usable |

### US-015: Configurable per-shelf book limit

**Priority:** low

> As a operator, I want the maximum books per shelf to be configurable with a sensible default, so that I can tune capacity without code changes.

| ID | Given | When | Then |
|---|---|---|---|
| AC-035 | MAX_BOOKS_PER_SHELF is not explicitly set | the app runs | the per-shelf limit is 50 |
| AC-036 | MAX_BOOKS_PER_SHELF is set to a different value via configuration | a user adds books to a shelf | the shelf is considered full at that configured number and the full message appears accordingly |

### US-016: Free app with no payment features

**Priority:** low

> As a user, I want to use the app at no cost, so that I can manage my books without billing.

| ID | Given | When | Then |
|---|---|---|---|
| AC-037 | I use any feature of the app | I create accounts, shelves, or books | no payment, billing, or subscription step is ever presented and all features are available for free |
<!-- sdlc:auto:end epics -->
