# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-001 · approved · source: architecture:summary

Overall system architecture (version 1, approved): a React SPA talks to an Express REST API backed by PostgreSQL, deployed on AWS. Passwords are bcrypt-hashed; sessions are server-side opaque tokens sent as a Bearer header.

A personal bookshelf web app built as a React 19 single-page frontend talking to an Express 5 REST API backed by PostgreSQL 16, deployed on AWS. Each user privately owns shelves (unique name per user, max 100 chars) and books (title/author required, newest-first listing, read/unread toggle), with a configurable per-shelf limit (MAX_BOOKS_PER_SHELF, default 50), database-enforced cascade delete, and per-user isolation. No email, payments, or file uploads are in scope. Status: approved, version 1.

### ARCH-002 · approved · source: architecture:technology_decisions

Approved technology stack: React 19 frontend, Express 5 backend, PostgreSQL 16 database, hosted on AWS. Alternatives were considered for each layer but not selected.

Frontend: React 19 (alternatives considered: Vue, Svelte) -- built as a Vite SPA on its own origin, stores the opaque session token, sends it as a Bearer header, renders responsive shelves/books screens. Backend: Express 5 (alternatives considered: NestJS, Fastify) -- hosts the REST API, bcrypt password hashing, token-based session middleware, per-user ownership checks. Database: PostgreSQL 16 (alternatives considered: MySQL, SQLite) -- composite unique index enforces unique shelf names per user, ON DELETE CASCADE removes a shelf's books, user-scoped foreign keys keep data isolated; sessions stored here so sign-out and expiry revoke them server-side. Cloud: AWS (alternatives considered: Render, Fly.io) -- managed RDS PostgreSQL removes database host maintenance; small low-cost instances suit modest personal traffic with no scaling provisions.

### ARCH-003 · approved · source: architecture:components:web

The web component is a React 19 SPA providing the responsive UI for sign-in/sign-up, shelves, and books.

Stores the opaque session token and sends it as Authorization: Bearer on every API call. Shows only the sign-in/sign-up screens when no token is present, satisfying the signed-out-sees-only-sign-in behavior.

**Related:** US-001, US-002, US-003, US-004

### ARCH-004 · approved · source: architecture:components:api

The api component is an Express 5 REST API handling authentication, session validation, and shelf/book CRUD.

Hashes passwords with bcrypt, issues and revokes opaque session tokens, enforces per-user isolation (own resources only) and the per-shelf book limit (MAX_BOOKS_PER_SHELF).

**Related:** US-014, US-015, US-016

### ARCH-005 · approved · source: architecture:components:db

The db component is PostgreSQL 16, storing users, sessions, shelves, and books.

Enforces unique shelf name per user, cascade-deletes books with their shelf, and keeps each user's data isolated via foreign keys and ownership checks.

**Related:** US-007, US-013, US-014, US-015

### ARCH-006 · approved · source: architecture:critical_path:signup

Sign-up and session establishment: the API validates input, rejects duplicates/malformed fields, hashes the password, creates the user, and returns an opaque session token for the SPA to store.

A new visitor submits email and password. The API validates input, rejects a duplicate email and malformed/missing fields, hashes the password with bcrypt, creates the user, issues an opaque session token, and returns it in the response body for the SPA to store.

**Related:** US-001

### ARCH-007 · approved · source: architecture:critical_path:auth_ownership

Authenticated request with ownership check: middleware validates the Bearer token and rejects missing/expired tokens with 401; handlers scope all queries by user id so another user's resource is not found.

Every protected call carries the Bearer token. Middleware loads the session, rejects missing/expired tokens with 401, and sets the user. Shelf/book handlers scope all queries by the authenticated user id so another user's resource returns 404.

**Related:** US-002, US-003, US-014, US-015

### ARCH-008 · approved · source: architecture:critical_path:add_book_limit

Add a book with limit enforcement: the API checks ownership, requires title and author, counts existing books against MAX_BOOKS_PER_SHELF, and either inserts the book or returns a shelf-is-full error.

A signed-in user adds a book to their shelf. The API checks ownership, requires title and author, counts existing books against MAX_BOOKS_PER_SHELF, and either inserts the book (not-read by default) or returns a shelf-is-full error.

**Related:** US-008, US-009, US-016

### ARCH-009 · approved · source: architecture:entities

Data model: four tables -- users, sessions, shelves, books -- with foreign-key relationships enforcing ownership and cascade behavior.

users: id, email, password_hash, created_at. sessions: token, user_id, created_at, expires_at. shelves: id, user_id, name, created_at. books: id, shelf_id, title, author, is_read, created_at.

**Related:** US-001, US-005, US-006, US-007, US-008, US-009, US-012, US-013

### ARCH-010 · approved · source: architecture:endpoints:auth

Authentication endpoints: signup, signin, signout, and me, all returning or consuming the opaque session token.

POST /auth/signup -- create an account with email and password; returns an opaque session token on success. POST /auth/signin -- sign in with email and password; returns an opaque session token; invalid credentials return one generic message. POST /auth/signout -- end the current session by revoking its token server-side. GET /auth/me -- return the current signed-in user if the token is valid, so the SPA can restore session state.

**Related:** US-001, US-002, US-003, US-004

### ARCH-011 · approved · source: architecture:endpoints:shelves

Shelf endpoints: list, create (with uniqueness and length constraints), and delete (cascading to books, 404 for other users' shelves).

GET /shelves -- list the signed-in user's shelves by name. POST /shelves -- create a shelf with a name up to 100 characters, unique per user. DELETE /shelves/:shelfId -- delete a shelf the user owns; its books are cascade-deleted; another user's shelf is not found.

**Related:** US-005, US-006, US-007, US-014, US-015

### ARCH-012 · approved · source: architecture:endpoints:books

Book endpoints: list newest-first, add (required fields, shelf-full rejection), toggle read status, and delete -- each scoped to the owning user.

GET /shelves/:shelfId/books -- list books on a shelf the user owns, newest-first, with title, author, and read status. POST /shelves/:shelfId/books -- add a book with required title and author; starts not-read; rejected when the shelf is full. PATCH /books/:bookId -- toggle a book's read status; another user's book is not found. DELETE /books/:bookId -- delete a book the user owns; another user's book is not found.

**Related:** US-008, US-009, US-010, US-011, US-012, US-013, US-014, US-015, US-016

### ARCH-013 · approved · source: architecture:deployment_nodes

Deployment topology: a static SPA host, a small Express API server, and a managed PostgreSQL database, all on AWS.

SPA Host: React static site on S3 + CloudFront serving static assets. API Server: Express API on Elastic Beanstalk / small EC2 running Node.js 22. Database: Amazon RDS for PostgreSQL 16.
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start building-blocks -->
## Building Block View

| ID | Name | Technology | Responsibility | Depends on |
|---|---|---|---|---|
| web | React SPA | React 19 | Responsive browser UI for sign-in/sign-up, shelves, and books. Stores the opaque session token and sends it as Authorization: Bearer on every API call. Shows only sign-in/sign-up when no token is present. | api |
| api | Express API | Express 5 | REST API handling authentication, session validation, and shelf/book CRUD. Hashes passwords, issues and revokes opaque session tokens, enforces per-user isolation and the per-shelf book limit. | db |
| db | PostgreSQL Database | PostgreSQL 16 | Stores users, sessions, shelves, and books. Enforces unique shelf name per user, cascade-deletes books with their shelf, and keeps each user's data isolated via foreign keys and ownership checks. | — |

```mermaid
graph TD
  c_web["React SPA"]
  c_api["Express API"]
  c_db["PostgreSQL Database"]
  c_web --> c_api
  c_api --> c_db
```
<!-- sdlc:auto:end building-blocks -->

<!-- sdlc:auto:start runtime -->
## Runtime View

### Sign up and establish session

A new visitor submits email and password. The API validates input, rejects a duplicate email and malformed/missing fields, hashes the password with bcrypt, creates the user, issues an opaque session token, and returns it in the response body for the SPA to store.

- **Components:** web, api, db
- **Modules:** authRoutes, authController, userRepository, sessionRepository, passwordHasher
- **Key functions:** signup(email, password), validateCredentials(email, password), hashPassword(password), createUser(email, passwordHash), issueSession(userId)

```mermaid
sequenceDiagram
  participant Web
  participant API
  participant DB
  Web->>API: POST /auth/signup email and password
  API->>API: validate email and password
  API->>DB: SELECT user by email
  DB-->>API: none found
  API->>API: bcrypt hash password
  API->>DB: INSERT user
  API->>DB: INSERT session with token
  DB-->>API: session row
  API-->>Web: 201 token and user
  Web->>Web: store token for Bearer header
```

### Authenticated request with ownership check

Every protected call carries the Bearer token. Middleware loads the session, rejects missing/expired tokens with 401, and sets the user. Shelf/book handlers scope all queries by the authenticated user id so another user's resource returns 404.

- **Components:** web, api, db
- **Modules:** authMiddleware, sessionRepository, shelfController, bookController
- **Key functions:** requireSession(req), loadSession(token), getShelfForUser(shelfId, userId), listBooksNewestFirst(shelfId, userId)

```mermaid
sequenceDiagram
  participant Web
  participant API
  participant DB
  Web->>API: GET /shelves/:id/books with Bearer token
  API->>DB: SELECT session by token not expired
  DB-->>API: session with user id
  API->>DB: SELECT shelf by id and user id
  DB-->>API: shelf or empty
  alt shelf not owned
    API-->>Web: 404 not found
  else owned
    API->>DB: SELECT books order by created_at desc
    DB-->>API: books
    API-->>Web: 200 books
  end
```

### Add a book with limit enforcement

A signed-in user adds a book to their shelf. The API checks ownership, requires title and author, counts existing books against MAX_BOOKS_PER_SHELF, and either inserts the book (not-read by default) or returns a shelf-is-full error.

- **Components:** web, api, db
- **Modules:** bookController, bookRepository, config
- **Key functions:** addBook(shelfId, userId, title, author), countBooks(shelfId), getMaxBooksPerShelf()

```mermaid
sequenceDiagram
  participant Web
  participant API
  participant DB
  Web->>API: POST /shelves/:id/books title and author
  API->>DB: SELECT shelf by id and user id
  DB-->>API: shelf or empty
  alt not owned
    API-->>Web: 404 not found
  else owned
    API->>DB: SELECT count books for shelf
    DB-->>API: count
    alt count at limit
      API-->>Web: 409 shelf is full
    else below limit
      API->>DB: INSERT book is_read false
      DB-->>API: book row
      API-->>Web: 201 book
    end
  end
```
<!-- sdlc:auto:end runtime -->

<!-- sdlc:auto:start deployment-view -->
## Deployment View

| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| SPA Host | React static site (S3 + CloudFront) | Static assets | CDN edge cache | dev |
| API Server | Express API on Elastic Beanstalk / small EC2 | Node.js 22 | Single small instance (modest personal traffic) | dev |
| Database | Amazon RDS for PostgreSQL 16 | PostgreSQL 16 | Single small instance (db.t4g.micro), encryption at rest enabled | dev |

| Source | Target | Protocol |
|---|---|---|
| SPA Host | API Server | HTTPS |
| API Server | Database | PostgreSQL/TLS |

```mermaid
graph LR
  n_SPA_Host["SPA Host<br/>React static site (S3 + CloudFront)"]
  n_API_Server["API Server<br/>Express API on Elastic Beanstalk / small EC2"]
  n_Database["Database<br/>Amazon RDS for PostgreSQL 16"]
  n_SPA_Host -->|"HTTPS"| n_API_Server
  n_API_Server -->|"PostgreSQL/TLS"| n_Database
```
<!-- sdlc:auto:end deployment-view -->

<!-- sdlc:auto:start decisions -->
## Architecture Decisions

| Layer | Choice | ADR |
|---|---|---|
| Frontend | React 19 | [ADR-0001](adr/frontend.md) |
| Backend | Express 5 | [ADR-0002](adr/backend.md) |
| Database | PostgreSQL 16 | [ADR-0003](adr/database.md) |
| Cloud | AWS | [ADR-0004](adr/cloud.md) |
<!-- sdlc:auto:end decisions -->

<!-- sdlc:auto:start links -->
## Related Documents

- [Data Model](data-model.md)
- [API Specification](api/openapi.yaml)
- [Architecture Decision Records](adr/README.md)
<!-- sdlc:auto:end links -->
