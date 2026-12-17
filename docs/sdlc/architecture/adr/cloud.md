<!-- sdlc:auto:start adr -->
# ADR-0004: Use AWS for Cloud

Status: Accepted  
Date: 2026-12-17

## Context and Problem Statement

Which Cloud technology does the project use? Decided in architecture v1.

## Considered Options

- AWS
- Render
- Fly.io

## Decision Outcome

Chosen option: AWS, because Approved stack. Managed RDS PostgreSQL removes database host maintenance, and small low-cost instances suit modest personal traffic with no scaling provisions.

## Consequences

More setup than an all-in-one PaaS, but gives managed Postgres and room to stay on small instances.
<!-- sdlc:auto:end adr -->