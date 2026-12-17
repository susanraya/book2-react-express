<!-- sdlc:auto:start adr -->
# ADR-0002: Use Express 5 for Backend

Status: Accepted  
Date: 2026-12-17

## Context and Problem Statement

Which Backend technology does the project use? Decided in architecture v1.

## Considered Options

- Express 5
- NestJS
- Fastify

## Decision Outcome

Chosen option: Express 5, because Approved stack. Hosts the REST API, bcrypt password hashing, token-based session middleware, and per-user ownership checks for shelves and books.

## Consequences

Minimal framework means validation and session handling are assembled from libraries rather than provided out of the box.
<!-- sdlc:auto:end adr -->