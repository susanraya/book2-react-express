<!-- sdlc:auto:start adr -->
# ADR-0001: Use React 19 for Frontend

Status: Accepted  
Date: 2026-12-17

## Context and Problem Statement

Which Frontend technology does the project use? Decided in architecture v1.

## Considered Options

- React 19
- Vue
- Svelte

## Decision Outcome

Chosen option: React 19, because Approved stack. Built as a Vite SPA on its own origin; it stores the opaque session token and sends it as a Bearer header, and renders responsive shelves/books screens.

## Consequences

A client-side SPA needs a small client router and explicit token handling since there is no shared-origin cookie session.
<!-- sdlc:auto:end adr -->