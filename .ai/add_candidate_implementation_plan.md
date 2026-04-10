# Plan: Add Candidate Feature

## Context

This is the first feature of the LTI (Talent Tracking System) ATS application. The codebase is greenfield — a skeleton Express+Prisma backend and CRA frontend with no routes, controllers, or services yet. This feature establishes the architectural patterns all future features will follow. We implement bottom-up: backend first, then frontend, then integration test.

**User story**: `.ai/add_candidate.md` — Recruiter adds candidates via a form with validation, resume upload, and confirmation.

## Decision Tracking

Decisions are captured in two places:
- **Story-specific** decisions → `.ai/add_candidate.md` (appended as a Decisions section)
- **App-wide/transversal** decisions → `.ai/backend.md`, `.ai/frontend.md`, `.ai/data-model.md`

### Story-specific decisions
- Education & work experience: simple text fields (not structured tables)
- Address: single text field
- Resume storage: separate `CandidateResume` table (one-to-one with Candidate) using PostgreSQL `bytea`, 5MB max, PDF/DOCX only. Keeps Candidate table lightweight.
- Auth: none for this story

### Transversal decisions (go in .ai/*.md files)
- **Backend** (`.ai/backend.md`): Routes → Controllers → Services pattern; express-validator for validation; multer for file uploads; Swagger via swagger-jsdoc; consistent error shape `{ errors: [{ msg, path }] }`
- **Frontend** (`.ai/frontend.md`): Pages + Components + Services structure; react-router-dom for routing; native fetch (no axios); CRA proxy to backend (no cors); minimal CSS (no framework); Layout component wraps all pages
- **Data model** (`.ai/data-model.md`): Prisma ORM with PostgreSQL; timestamps (createdAt/updatedAt) on all models; email as unique identifier for candidates; large binary data in dedicated related tables (not inline on parent)

---

## Phase 1: Backend Dependencies

```bash
cd backend
npm install multer express-validator
npm install -D @types/multer @types/swagger-jsdoc @types/swagger-ui-express
```

## Phase 2: Prisma Schema & Migration

**File**: `backend/prisma/schema.prisma` — Add `Candidate` and `CandidateResume` models (keep existing `User`):

**Candidate**:
| Field | Type | Notes |
|---|---|---|
| id | Int @id autoincrement | PK |
| firstName | String | required |
| lastName | String | required |
| email | String @unique | required, prevents duplicates |
| phone | String | required |
| address | String? | optional |
| education | String? | optional |
| workExperience | String? | optional |
| resume | CandidateResume? | one-to-one relation |
| createdAt | DateTime @default(now()) | |
| updatedAt | DateTime @updatedAt | |

**CandidateResume** (separate table — avoids loading bytea on every candidate query):
| Field | Type | Notes |
|---|---|---|
| id | Int @id autoincrement | PK |
| candidateId | Int @unique | FK to Candidate, one-to-one |
| filename | String | original filename |
| mimeType | String | application/pdf or docx |
| data | Bytes | file content |
| createdAt | DateTime @default(now()) | |

Then run: `npx prisma migrate dev --name add-candidate-model`

## Phase 3: Backend Implementation

### New files to create (in dependency order):

1. **`backend/src/types/candidate.ts`** — `CreateCandidateDto` and `CandidateResponse` interfaces. Response includes `resumeFilename` (from related CandidateResume) but never `resumeData`.

2. **`backend/src/services/candidateService.ts`** — `createCandidate(dto, file?)` function. Uses Prisma nested write: `prisma.candidate.create({ data: { ...dto, resume: { create: { ... } } } })` to atomically create both Candidate and CandidateResume in one transaction. Pure business logic, no HTTP awareness.

3. **`backend/src/middleware/upload.ts`** — Multer config with `memoryStorage()`, 5MB limit, PDF/DOCX filter. Single file field named `resume`. Buffer maps directly to Prisma Bytes.

4. **`backend/src/middleware/validation.ts`** — `express-validator` chains for candidate fields + `handleValidationErrors` middleware. Returns `{ errors: [{ msg, path }] }` on 400.

5. **`backend/src/controllers/candidateController.ts`** — `addCandidate(req, res)`. Extracts DTO from `req.body`, file from `req.file`, calls service, maps response (includes `resume.filename` from related table, excludes `resume.data`). Catches Prisma `P2002` (duplicate email) → 409.

6. **`backend/src/routes/candidateRoutes.ts`** — `POST /` with middleware chain: `uploadResume → validateCandidate → handleValidationErrors → addCandidate`. Includes Swagger JSDoc annotations.

7. **`backend/src/routes/index.ts`** — Route aggregator. `router.use('/candidates', candidateRoutes)`. Future features add one line here.

8. **`backend/src/config/swagger.ts`** — swagger-jsdoc config scanning `./src/routes/*.ts`.

### Modify existing:

9. **`backend/src/index.ts`** — Add imports for `swagger-ui-express`, routes. Add middleware: `express.json()`, `express.urlencoded()`. Mount `/api-docs` (Swagger UI) and `/api` (routes). Enhance error handler to catch multer errors (file size/type) as JSON.

### Error response shape (consistent everywhere):
```json
{ "errors": [{ "msg": "...", "path": "fieldName" }] }
```

### Middleware chain order (critical):
`multer` (parses multipart → populates req.body & req.file) → `express-validator` (validates body fields) → `handleValidationErrors` (returns 400) → `controller`

## Phase 4: Backend Tests

10. **Create `backend/src/tests/candidate.test.ts`** — Integration tests with supertest. Prisma is mocked (via `jest.mock('../lib/prisma')`) to avoid polluting the real database. Mock `prisma.candidate.create` to return fake data for success cases and throw `{ code: 'P2002' }` for duplicate tests.

    Tests:
    - 201 with required fields only (no resume → response has `resumeFilename: null`)
    - 201 with all fields + PDF resume (response includes `resumeFilename`, no `resumeData`)
    - 400 missing required fields (never reaches Prisma — fails at validation middleware)
    - 400 invalid email format (never reaches Prisma — fails at validation middleware)
    - 409 duplicate email (mock Prisma throws P2002)
    - 400 file exceeds 5MB (never reaches Prisma — fails at multer middleware)
    - 400 invalid file type (never reaches Prisma — fails at multer middleware)

    Note: Real DB persistence is validated in Phase 9 (manual E2E test).

Run: `cd backend && npm test`

## Phase 5: Frontend Dependencies

```bash
cd frontend
npm install react-router-dom@6 react-hook-form
```

Also add `"proxy": "http://localhost:3010"` to `frontend/package.json` (CRA dev proxy — replaces need for CORS).

Notes:
- `@types/react-router-dom` not needed — types bundled since v6.
- `react-router-dom` pinned to v6 — v7 requires Node >= 20, we run Node 18.
- `react-hook-form` — industry standard for React forms. Types bundled.

## Phase 6: Frontend Implementation

### New files:

12. **`frontend/src/types/candidate.ts`** — `CandidateFormData`, `CandidateResponse` (with `resumeFilename: string | null`, no binary data), `ApiError`, `ApiErrorResponse`, `ApiSuccessResponse` interfaces.

13. **`frontend/src/services/candidateService.ts`** — `createCandidate(data)` builds `FormData`, POSTs to `/api/candidates` (relative URL, proxied by CRA). Uses fetch directly — no wrapper. Does NOT set Content-Type header (browser sets multipart boundary automatically).

14. **`frontend/src/components/Layout.tsx`** — Shared layout with nav bar (links: Home, Add Candidate) and `<main>` content area. All pages get this automatically.

15. **`frontend/src/components/AddCandidateForm.tsx`** — The core form component using React Hook Form:
    - `useForm<CandidateFormData>()` with validation rules via `register()`
    - File input handled separately (register + manual validation for type/size)
    - `submitStatus` state: idle/submitting/success/error
    - `serverError` state for API-level errors
    - On submit: `handleSubmit()` → call service → show success banner or map server errors
    - Accessibility: `aria-required`, `aria-invalid`, `aria-describedby`, `role="alert"` for errors, `role="status"` for success
    - Submit button shows "Adding..." and disables via `formState.isSubmitting`

16. **`frontend/src/pages/HomePage.tsx`** — Simple dashboard with "Add Candidate" button/link (satisfies AC #1: "clearly visible button or link").

17. **`frontend/src/pages/AddCandidatePage.tsx`** — Wraps `<AddCandidateForm />` with heading.

### Modify existing:

19. **`frontend/src/index.tsx`** — Wrap `<App />` in `<BrowserRouter>`.

20. **`frontend/src/App.tsx`** — Replace CRA boilerplate with `<Layout>` + `<Routes>`: `/` → HomePage, `/add-candidate` → AddCandidatePage.

21. **`frontend/src/App.css`** — Replace CRA boilerplate with minimal functional styles: layout, nav, form groups, buttons, alert banners.

## Phase 7: Frontend Tests

22. **Update `frontend/src/tests/App.test.tsx`** — Wrap in `<BrowserRouter>`, assert "Add Candidate" link renders.

23. **Create `frontend/src/tests/AddCandidateForm.test.tsx`** — Mock `candidateService`:
    - Renders all form fields
    - Shows validation errors for empty required fields
    - Shows error for invalid email
    - Submits successfully with valid data, shows confirmation
    - Shows server error on failure

Run: `cd frontend && npm test`

## Phase 8: Document Decisions

24. **Update `.ai/add_candidate.md`** — Append a "Decisions" section with story-specific choices (data model for education/experience/address, resume storage approach, no auth).

25. **Create `.ai/backend.md`** — Document transversal backend patterns: directory structure, Routes→Controllers→Services, validation approach, error response shape, middleware conventions, Swagger setup.

26. **Create `.ai/frontend.md`** — Document transversal frontend patterns: directory structure (pages/components/services/types), routing setup, API service layer, form validation approach, styling conventions.

27. **Update `.ai/data-model.md`** — Already created during Phase 2. Review and update if any conventions changed during implementation.

## Phase 9: E2E Tests (Playwright)

Automated E2E tests replacing the manual integration tests. Tests the full stack: browser → frontend → backend → PostgreSQL.

### Setup

28. **Create root `package.json`** — E2E deps: `@playwright/test@1.48.2` (pinned for Node 18.12), `pg` (DB cleanup). Scripts: `test:e2e`, `test:e2e:headed`.

29. **Run `npm install && npx playwright install chromium`** — Chromium only, minimal.

30. **Create `playwright.config.ts`** (root):
    - `testDir: './e2e'`, `fullyParallel: false`, `workers: 1` (serial — shared DB)
    - `globalSetup: './e2e/global-setup.ts'`
    - `baseURL: 'http://localhost:3000'`
    - `screenshot` + `trace`: only on failure
    - Two webServers (both `reuseExistingServer: false`):
      - Backend: `DATABASE_URL=postgresql://LTIdbUser:...@localhost:5432/LTIdb_test cd backend && npm run dev` (port 3010)
      - Frontend: `cd frontend && npm start` (port 3000)
    - Note: dev and E2E cannot run simultaneously (same ports, CRA proxy hardcoded to 3010)

31. **Create `e2e/global-setup.ts`** — Connects to PostgreSQL `postgres` DB via `pg`, creates `LTIdb_test` if not exists, runs `cd backend && DATABASE_URL=...LTIdb_test npx prisma migrate deploy`. Runs once before all tests.

32. **Create `e2e/fixtures/sample.pdf`** — Minimal valid PDF (~120 bytes) for upload tests.

33. **Create `e2e/add-candidate.spec.ts`** — `beforeEach` truncates `CandidateResume` + `Candidate` in LTIdb_test via `pg`. Accessibility-first selectors (`getByLabel`, `getByRole`).

    Tests:
    - Home page → "Add Candidate" link → navigates to `/add-candidate` (AC1)
    - Required fields only → success banner + form reset (AC2, AC5)
    - All fields + PDF upload → success (AC2, AC4, AC5)
    - Empty required fields → validation errors (AC3)
    - Invalid email → email error (AC3)
    - Duplicate email → "already exists" server error (AC6)
    - Invalid file type → file type error (AC4)

34. **Append to `.gitignore`** — `/test-results`, `/playwright-report`, `/playwright/.cache`

### Test database isolation
- Separate `LTIdb_test` database in the same PostgreSQL container. Dev DB `LTIdb` never touched.
- Backend started with `DATABASE_URL` env var → overrides Prisma's `.env` parsing (verified).
- `reuseExistingServer: false` → cannot accidentally reuse dev server connected to dev DB.

## Phase 10: Verification

### Automated
```bash
cd backend && npm test                 # 7 candidate tests (mocked Prisma)
cd frontend && npm test                # 6 component tests
cd . && npm run test:e2e               # 7 E2E tests (real DB: LTIdb_test)
```

### Manual checks
1. After E2E run: verify `LTIdb_test` has data, `LTIdb` (dev) is unchanged
2. Check `http://localhost:3010/api-docs` → Swagger UI shows the endpoint

### Verify decision docs
Confirm `.ai/add_candidate.md`, `.ai/backend.md`, `.ai/frontend.md`, `.ai/data-model.md` are up to date.
