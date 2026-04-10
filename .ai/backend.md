# Backend Standards & Patterns

## Architecture

**Routes → Controllers → Services** layering:
- **Routes**: Define endpoints, wire middleware chain, contain Swagger JSDoc annotations. One file per entity.
- **Controllers**: Handle HTTP — extract data from `req`, call services, shape the response. Async functions returning `Promise<void>`. Catch known Prisma error codes (e.g., `P2002` → 409).
- **Services**: Pure business logic + Prisma calls. No HTTP awareness (no `req`/`res`). Accept typed DTOs + optional parameters, return typed Prisma results.

**Route aggregator** at `routes/index.ts` — each feature adds one `router.use('/entity', entityRoutes)` line. All routes mounted under `/api` in `index.ts`.

**Prisma client** lives in `lib/prisma.ts`. All services import from there, never from `index.ts` (avoids circular dependencies).

## Directory Structure

```
backend/src/
  config/        # App-wide config (swagger, etc.)
  controllers/   # HTTP request/response handling
  lib/           # Shared infrastructure (prisma)
  middleware/    # Express middleware (validation, upload, etc.)
  routes/        # Route definitions + Swagger JSDoc
  services/      # Business logic + DB calls
  types/         # Shared TypeScript interfaces
  tests/         # Jest + supertest tests
```

## Error Handling

**All error responses use the `errors` array shape.** The minimum guaranteed fields are `msg` and optionally `path`:
```json
{ "errors": [{ "msg": "...", "path": "fieldName" }] }
```

Clients should always read `msg` for display and `path` (when present) for field-level mapping.

- **Validation errors (400)**: returned by `handleValidationErrors` middleware via `express-validator`. These include additional fields (`type`, `value`, `location`) beyond the minimum shape — clients can ignore them.
- **Controller errors (409, 500)**: return only `{ msg }` without `path` (e.g., duplicate email, internal server error).
- **Infrastructure errors (400)**: multer file size/type errors caught by global error handler, return only `{ msg }` without `path`.
- **Prisma constraint violations**: caught in controllers by error code (e.g., `P2002` → 409).
- **Custom error classes**: use a `code` property (never match on `err.message` strings). Example: `FileValidationError` with `code = 'FILE_VALIDATION'`.
- **Global error handler** in `index.ts`: catches infrastructure errors (multer file size, custom error codes) and returns structured JSON.

## Validation

- Use **express-validator** chains as middleware arrays, exported per entity (e.g., `validateCandidate`)
- Pair with **`handleValidationErrors`** middleware — runs after validators, returns 400 with field-level errors
- Middleware chain order when file upload is involved: `multer → validators → handleValidationErrors → controller` (multer must parse multipart before validators can read `req.body`)

## Types

- **DTO interfaces** for input: `Create*Dto` — defines what the service accepts
- **Response interfaces** for output: `*Response` — defines what the API returns. Deliberately exclude sensitive or heavy data (e.g., binary file content, internal IDs of related tables)
- Types live in `types/` directory, one file per entity

## File Uploads

- **Multer** with `memoryStorage()` — file available as `req.file.buffer` (maps directly to Prisma `Bytes`)
- File size and type limits configured in middleware (`middleware/upload.ts`)
- Custom `FileValidationError` class for type rejection (caught by global error handler via `code` property)

## Swagger

- JSDoc annotations written directly on route files
- `swagger-jsdoc` scans `./src/routes/*.ts`
- Swagger UI mounted at `/api-docs`

## Testing

**Stack**: Jest + ts-jest + supertest. Tests live in `src/tests/`, one file per entity.

**Approach**: Integration tests via supertest against the exported `app`. Tests exercise the full middleware chain (multer → validation → controller → service) without a running server.

**Database isolation**: Mock Prisma at the module level with `jest.mock('../lib/prisma')`. Mock only the methods used. Real DB validation is done manually in E2E testing.

**Rules**:
- `beforeEach(() => jest.clearAllMocks())` — prevent state leakage between tests
- One `describe` per endpoint, one `it` per scenario
- Middleware-level rejections (400s) must assert the service mock was **not** called
- Success tests assert both the HTTP response shape and the service mock call arguments
- Use `.toMatch(/pattern/i)` for error messages, not exact string equality
- Centralize test data in shared fixtures with an override helper for per-test variations
- `NODE_ENV=test` set in `jest.config.js` — guards `app.listen()` so Jest exits cleanly

## Conventions

- Trailing commas, single quotes (per `.prettierrc`)
- Async controller functions return `Promise<void>`
- Service functions return typed Prisma results with `include`/`select` as needed
- No CORS — frontend will use CRA dev proxy (`"proxy": "http://localhost:3010"` in `frontend/package.json`, configured in Phase 6)
