# Frontend Standards & Patterns

## Directory Structure

```
frontend/src/
  components/   # Reusable UI components
  pages/        # Route-level components (one per route)
  services/     # API calls (one per entity)
  types/        # Shared TypeScript interfaces
```

## Routing

- react-router-dom v6. `BrowserRouter` in `index.tsx`, `Routes` in `App.tsx`.
- `Layout` component wraps all routes — add new pages as `<Route>` entries.

## Forms

- **React Hook Form** for all forms: `useForm()` + `register()` + `handleSubmit()`.
- Declare validation rules inline via `register()` options.
- Use `formState.isSubmitting` for button state — no manual loading state.
- Add `noValidate` to `<form>` (RHF handles validation).
- File inputs: merge RHF ref with a local ref for manual DOM clearing on reset.

## API Services

- One service per entity, using `fetch` with relative URLs (CRA proxy forwards to backend).
- Never set `Content-Type` on `multipart/form-data` requests.
- Throw `ApiRequestError` (extends `Error`) with `errors[]` array — never throw plain objects.
- Catch network failures (`TypeError`) separately from API errors.

## Error Handling

- Check `err.name === 'ApiRequestError'` in catch blocks — `instanceof` breaks across Jest module boundaries, `.name` is a string and works reliably.
- Two state variables: `successMessage` and `serverError` (strings). Truthy = show, empty = hide.

## Accessibility

- All inputs: `<label htmlFor>` + matching `id`.
- Required fields: `aria-required="true"`.
- Invalid fields: `aria-invalid="true"` + `aria-describedby` pointing to error element.
- Error messages: `role="alert"`. Success messages: `role="status"`.

## Styling

- Plain CSS in `App.css`, no framework.
- Use `aria-invalid` attribute selector for error border styling.

## Testing

**Stack**: Jest + ts-jest + jsdom + @testing-library/react + @testing-library/user-event.

**Config** (`jest.config.js`):
- `setupFilesAfterEnv` (not `setupFiles`) for `@testing-library/jest-dom` matchers
- `moduleNameMapper` to stub CSS and image imports
- `testEnvironment: 'jsdom'`

**Rules**:
- Query by accessibility: `getByLabelText`, `getByRole` — never by class name or test ID
- User interaction via `userEvent` (simulates real behavior), not `fireEvent`
- Async state updates: wrap assertions in `waitFor()`
- `beforeEach(() => jest.clearAllMocks())` — prevent state leakage
- Pattern matching for text assertions: `/some text/i` not exact strings

**Mocking services**:
- Mock at module level with `jest.mock()` + `jest.requireActual()` to preserve non-mocked exports
- Validation tests don't need mocks — they test real RHF validation and verify the service mock was NOT called
- Wrap components in `<BrowserRouter>` when they use routing

**Test structure**:
- Tests in `src/tests/`, mocks in `src/tests/__mocks__/`
- Shared `renderForm()` helper wraps component in required providers
- One `describe` per component, one `it` per behavior

## Dependencies

- `react-router-dom` pinned to ~6.30.x (v7 requires Node 20+, project runs Node 18).
- `react-hook-form` pinned to ~7.51.x (latest requires TS 5+, project uses TS 4.9).
- Use tilde (`~`) not caret (`^`) for dependencies with known compatibility ceilings.
