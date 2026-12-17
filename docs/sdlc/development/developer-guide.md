# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `babad48` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
book2 react express is a generated two-app monorepo for a personal bookshelf product: a React 19 SPA (frontend/) built with Vite, and an Express 5 + TypeScript API (backend/) using Drizzle ORM against PostgreSQL. The frontend holds the approved, reviewed screens and currently runs on seeded sample data rather than live calls; the backend has no approved architecture yet and ships only a health check, with stub routers/handlers to be filled in as endpoints are approved. Data (when wired up) is persisted in PostgreSQL 16, created with a local docker-compose Postgres service or an in-memory PGlite fallback for backend dev/tests without a database.
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Node.js 22+ (matches backend/Dockerfile's node:22-slim base)
- npm
- Docker and Docker Compose (to run the local PostgreSQL service in docker-compose.yml)
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. Clone the repository
2. Install backend dependencies: cd backend && npm install
3. Install frontend dependencies: cd frontend && npm install
4. (Optional, for a real database) From the repo root run: docker compose up -d -- starts PostgreSQL 16 on localhost:5432 with user/db 'app'
5. Set DATABASE_URL in the backend environment to point at that Postgres instance; without it, the backend connects to an in-memory PostgreSQL (PGlite) that keeps no data across restarts
6. Start the backend: cd backend && npm run dev
7. Start the frontend: cd frontend && npm run dev
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| backend dev | `cd backend && npm run dev` | Runs the Express API with tsx watch (src/main.ts), listening on PORT (default 8000) and HOST (default 0.0.0.0) |
| backend build | `cd backend && npm run build` | Compiles the backend TypeScript to dist/ via tsconfig.build.json |
| backend start | `cd backend && npm run start` | Runs the compiled backend from dist/main.js (production) |
| frontend dev | `cd frontend && npm run dev` | Starts the Vite dev server for the React SPA |
| frontend build | `cd frontend && npm run build` | Bundles the frontend app with Vite (does not typecheck) |
| frontend preview | `cd frontend && npm run preview` | Serves the built frontend bundle locally |
| gen:api | `cd frontend && npm run gen:api` | Exports the backend's OpenAPI spec and regenerates frontend/src/api/schema.ts via openapi-typescript |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `.devcontainer` | VS Code devcontainer configuration for a consistent dev environment |
| `.quorq` | Quorq platform metadata (handoff.json) for this generated project |
| `backend` | Express 5 + TypeScript API service |
| `backend/src` | App source: entry point (main.ts), Express app factory (app.ts), DB connection (db.ts), Drizzle schema (schema.ts), OpenAPI export (openapi.ts), route stubs (stubs.ts) |
| `backend/scripts` | Standalone scripts, including export-openapi.ts for generating the OpenAPI spec |
| `backend/tests` | Vitest test suite and setup (database.test.ts, health.test.ts, setup.ts) |
| `frontend` | Vite + React 19 single-page application |
| `frontend/src` | App source: api client (api/client.ts, api/schema.ts), reusable blocks/components (blocks/), lib utilities (lib/), styling and entry (index.css, main.tsx) |
| `frontend/e2e` | Playwright end-to-end specs and support helpers (e.g. admin.ts) |
| `docker-compose.yml` | Local PostgreSQL 16 service for development |
| `sonar-project.properties` | SonarQube static analysis configuration |
| `TESTING.md` | Documentation on the test strategy and reporting conventions |
| `.env.example` | Template for environment variables used by the project |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- Both apps use ESM ('type': "module") with TypeScript, ESLint, and Prettier configs (eslint.config.js, .prettierrc, .prettierignore) kept green as a gate
- Backend: one router per component that owns endpoints, one handler per endpoint declared in the API spec; handlers start as stubs returning placeholders so the service runs before business logic is implemented
- Backend database tables are Drizzle pgTable definitions exported from src/schema.ts; db() creates any missing table on first connection and never alters or drops existing ones (no migrations yet)
- Backend falls back to an in-memory PostgreSQL (PGlite) when DATABASE_URL is unset, used for local dev/e2e without a real database server; production Docker image omits this dependency
- Frontend API access goes only through the generated client in src/api/client.ts (produced via npm run gen:api from the backend's OpenAPI spec), never raw fetch calls
- Frontend session auth uses a bearer token returned by login and stored in localStorage (see src/lib/api.ts), sent ahead of a shared project-id bearer on every call
- Frontend component tests live beside the components they cover; Playwright e2e specs live separately under frontend/e2e
- CORS origins for the backend are configured via ALLOWED_ORIGINS env var, defaulting to the Vite dev server origins in development
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| backend test | `cd backend && npm test` | Runs backend Vitest suite (tests/database.test.ts, tests/health.test.ts) |
| frontend test | `cd frontend && npm test` | Runs frontend Vitest component tests with jsdom |
| frontend e2e install | `cd frontend && npm run test:e2e:install` | Installs the Chromium browser Playwright needs |
| frontend e2e | `cd frontend && npm run test:e2e` | Runs Playwright acceptance tests; boots backend and frontend locally unless E2E_BASE_URL is set |
| backend lint | `cd backend && npm run lint` | Runs ESLint over the backend |
| frontend lint | `cd frontend && npm run lint` | Runs ESLint over the frontend |
| frontend typecheck | `cd frontend && npm run typecheck` | Runs tsc --noEmit (not run as part of the build) |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| Backend starts but data disappears between restarts | No DATABASE_URL is set, so the backend uses an in-memory PostgreSQL (PGlite) that keeps nothing. Set DATABASE_URL to a real Postgres instance (e.g. the one started by docker compose up -d) to persist data. |
| Frontend requests to the API are blocked by CORS | In development the backend only allows http://localhost:5173 and http://127.0.0.1:5173 by default; set ALLOWED_ORIGINS on the backend to include your frontend's actual origin. |
| npm run test:e2e fails because no browser is installed | Run npm run test:e2e:install first to fetch the Chromium build Playwright needs. |
| npm run build succeeds but tsc reports type errors | vite build does not typecheck; run npm run typecheck (tsc --noEmit) separately to catch and fix type issues before relying on a production build. |
| Backend has no real endpoints beyond /health | This is expected at this stage: no backend architecture was approved yet, so routers/handlers are stubs. Add real logic to backend/src once the architecture is approved. |
<!-- sdlc:auto:end troubleshooting -->
