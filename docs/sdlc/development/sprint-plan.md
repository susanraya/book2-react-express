# Sprint Plan

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start sprints -->
## Sprint 1: Sprint 1

EPIC-001 Authentication and Access Control

Capacity: 30 points · Committed: 13

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-001 | Story | Sign up with email and password | 5 | backend-agent | — |
| US-002 | Story | Sign in | 3 | backend-agent | US-001 |
| US-004 | Story | Signed-out visitors see only the sign-in page | 3 | frontend-agent | US-002 |
| US-003 | Story | Sign out | 2 | backend-agent | US-002 |

## Sprint 2: Sprint 2

EPIC-003 Shelf Management

Capacity: 30 points · Committed: 9

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-007 | Story | Create a shelf | 3 | backend-agent | US-002 |
| US-008 | Story | View my shelves | 3 | frontend-agent | US-007 |
| US-009 | Story | Delete a shelf and its books | 3 | backend-agent | US-007 |

## Sprint 3: Sprint 3

EPIC-004 Book Management

Capacity: 30 points · Committed: 10

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-010 | Story | Add a book to a shelf | 3 | backend-agent | US-007 |
| US-011 | Story | View books on a shelf newest-first | 3 | frontend-agent | US-010 |
| US-012 | Story | Toggle a book between read and not-read | 2 | backend-agent | US-010 |
| US-013 | Story | Delete a book | 2 | backend-agent | US-010 |

## Sprint 4: Sprint 4

Non-functional requirements and validation

Capacity: 30 points · Committed: 17

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-006 | Story | See and change only my own data | 5 | qa-agent | US-007, US-008, US-009, US-010, US-011, US-012, US-013 |
| US-005 | Story | Session security outcomes | 5 | security-agent | US-001, US-002, US-003 |
| US-014 | Story | Responsive web access on desktop and mobile | 5 | frontend-agent | US-008, US-011 |
| US-015 | Story | Configurable per-shelf book limit | 1 | devops-agent | US-010 |
| US-016 | Story | Free app with no payment features | 1 | qa-agent | — |

## Unscheduled

_Nothing unscheduled._
<!-- sdlc:auto:end sprints -->
