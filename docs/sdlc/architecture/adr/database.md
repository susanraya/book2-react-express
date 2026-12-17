<!-- sdlc:auto:start adr -->
# ADR-0003: Use PostgreSQL 16 for Database

Status: Accepted  
Date: 2026-12-17

## Context and Problem Statement

Which Database technology does the project use? Decided in architecture v1.

## Considered Options

- PostgreSQL 16
- MySQL
- SQLite

## Decision Outcome

Chosen option: PostgreSQL 16, because Approved stack. A composite unique index enforces unique shelf names per user, ON DELETE CASCADE removes a shelf's books, and user-scoped foreign keys keep data isolated — all as database guarantees. Sessions are stored here so sign-out and expiry revoke them server-side.

## Consequences

Full relational DB is heavier than needed for personal-scale traffic, but matches the 'all data in PostgreSQL' requirement.
<!-- sdlc:auto:end adr -->