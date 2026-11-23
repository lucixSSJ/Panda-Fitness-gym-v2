---
name: react-node-architecture
description: Enforces a decoupled React + Node.js architecture with feature-based frontend, layered backend, shared Zod contracts, centralized error handling, and unit tests. Use when scaffolding features, creating API endpoints, adding React components/hooks, or refactoring full-stack TypeScript/JavaScript projects.
---

# React + Node.js Architecture

Enforce a clean, scalable client-server architecture that adapts to existing repository layouts instead of imposing duplicate folders.

## 1. Detect Existing Layout First

Before creating or moving files, inspect the workspace root and `package.json` files to map real paths, language (TypeScript by default; respect plain JavaScript if the repo does not use TS), and installed libraries.

- **Frontend (`<FRONTEND_DIR>`):** Locate the directory containing `react` in `package.json` (e.g., `frontend/`, `client/`, `web/`, `apps/web/`, or `./`).
- **Backend (`<BACKEND_DIR>`):** Locate the directory containing `express`, `fastify`, `nestjs`, or server scripts (e.g., `backend/`, `server/`, `api/`, `apps/api/`, or `./`).
- **Shared (`<SHARED_DIR>`):** Locate `shared/`, `common/`, `packages/shared/`, or `types/`.
- **Never duplicate existing directories:** If equivalents already exist, use them. Only scaffold `client/`, `server/`, and `shared/` when initializing an empty (greenfield) workspace. If an existing monorepo uses TypeScript on both sides without a shared package, ask or add `shared/` only when workspace tooling supports it; otherwise mirror schemas per app.

## 2. Shared Validation Contracts

- Define request/response schemas with **Zod** in `<SHARED_DIR>/schemas/` (e.g., `auth.schema.ts`, `user.schema.ts`) as the single source of truth.
- Export both the runtime Zod schema and its inferred TypeScript type (`z.infer<typeof Schema>`).
- In separated repositories, keep equivalent Zod schemas under `src/schemas/` in both frontend and backend.

## 3. Frontend Rules (`<FRONTEND_DIR>/src/`)

Organize domain code by feature and keep shared primitives separate:

- `api/`: Base HTTP client (Axios or Fetch) with auth token and error-normalization interceptors.
- `components/`: Reusable, domain-agnostic UI primitives (buttons, inputs, modals).
- `features/<feature>/`: Self-contained business modules with `components/`, `hooks/` (TanStack Query for server state), `services/` (pure API functions), and `types/`.
- `layouts/`, `pages/`, `routes/`: App shells, route-level views, and public/private/role-based route guards.
- `store/`: Client-only global state (e.g., Zustand/Redux) strictly for session or UI state, not server cache.

### Frontend Standards

- Do not call `fetch` or `axios` directly inside presentational components. Follow `services/` -> `hooks/` -> component.
- Handle `loading`, `error` (actionable message), and `empty` states explicitly in every async view.
- Avoid `any` in TypeScript projects; rely on inferred Zod types or explicit interfaces.

## 4. Backend Rules (`<BACKEND_DIR>/src/`)

Follow strict layered boundaries:

`Route` -> `Middleware (Auth + Zod Validation)` -> `Controller` -> `Service` -> `Repository` -> `Database`

- `config/`: Startup-validated environment variables (Zod), DB connection, and CORS setup.
- `routes/`: Endpoint definitions under `/api/v1/<resource>` (or the project's existing prefix).
- `middlewares/`: Auth (JWT), request validation (`validateRequest(schema)` for `body`, `params`, `query`), and global error handler.
- `controllers/`: Extract validated data from `req`, call the service, and return standardized HTTP responses.
- `services/`: Pure business logic and transaction orchestration. Never import `req`/`res` or run raw ORM/SQL queries here.
- `repositories/`: Data-access layer encapsulating all ORM/database queries (Prisma, Drizzle, TypeORM, Mongoose, raw SQL) and returning clean domain objects.
- `models/` or `entities/`: Database schema/model definitions.
- `utils/`: Custom `AppError` class and stateless helpers.

*Pragmatic exception:* For trivial read-only or simple CRUD prototypes where no extra abstraction exists yet, you may keep thin repository calls lightweight, but never move database queries into controllers or routes.

## 5. Errors, Security, and Testing

- **Typed errors:** Throw `AppError(message, statusCode, errorCode)` in services instead of generic `new Error()` so the global error middleware maps exact HTTP statuses.
- **Auth:** Prefer JWT stored in `HttpOnly` cookies unless the existing project already uses another token strategy.
- **Response envelope:**
  - Success: `{ "success": true, "data": ... }`
  - Error: `{ "success": false, "error": { "code": "...", "message": "..." } }`
- **Unit tests:** When creating non-trivial backend services or complex frontend hooks, add a colocated test file (`*.test.ts` / `*.spec.ts`) covering at least one success path and one error path.