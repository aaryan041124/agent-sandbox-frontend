# Insurance Enrolment – Frontend

React 19 + TypeScript app (Vite, React Router 7) for enrolling in a life insurance policy.
Backend: `agent-sandbox-backend` (Spring Boot + MongoDB).

Pages: **Sign in** (or create account) → **Personal info** → **Coverage** → **Beneficiary** → **Review** → **Confirmation**, plus **Sign out**.

This app is a like-for-like migration of the earlier Angular 22 version. It keeps the same routes, page titles, markup,
CSS (`src/styles.scss` is unchanged apart from the root selector), text, validation rules and messages, API calls
and session handling.

## Run

```bash
npm install
npm start          # http://localhost:4200, /api is proxied to http://localhost:8080 (vite.config.ts)
npm test           # unit/component tests (Vitest + Testing Library)
npm run lint       # ESLint incl. jsx-a11y (strict)
npm run build      # type-check + production build to dist/
npm run test:e2e   # Playwright end-to-end + axe accessibility tests (builds, then serves dist with a mock API)
```

Start the backend first (see its README). Demo login: `demo@example.com` / `Password123!`.

`npm run test:e2e` needs a Playwright Chromium (`npx playwright install chromium`). It runs against
`e2e/mock-server.mjs`, which serves `dist/` and an in-memory mock of the API, so no backend is needed.
Set `BASE_URL` to test an already-running app.

## Structure

| Path                                    | What                                                         | Angular equivalent      |
| --------------------------------------- | ------------------------------------------------------------ | ----------------------- |
| `src/routes.tsx`                        | routes, titles, lazy pages, guards as loaders                | `app.routes.ts`         |
| `src/App.tsx`                           | shell: skip link, header, focus + announcement on navigation | `app.ts/html`           |
| `src/core/http.ts`                      | fetch wrapper: bearer token, 401 → `/signin?expired=1`       | `auth.interceptor.ts`   |
| `src/core/session.ts`, `auth.ts`        | session in `sessionStorage`, login/register/logout           | `auth.service.ts`       |
| `src/core/enrollment.ts`                | enrolment API + shared state                                 | `enrollment.service.ts` |
| `src/core/guards.ts`                    | step guard rules                                             | `guards.ts`             |
| `src/core/validators.ts`, `use-form.ts` | ports of Angular's validators, small form hook               | Reactive Forms          |
| `src/shared/`                           | `Field`, `ErrorSummary`, `Stepper`                           | `shared/`               |
| `src/pages/`                            | one component per page                                       | `pages/`                |

## Accessibility (WCAG 2.2 AA)

- Mobile-first layout, 44px touch targets, reflows at 320px, text resizes with user font size.
- Skip link, landmarks, one `h1` per page. On every route change focus moves to the `h1` and the page title is announced.
- Every input has a visible label. Hints and errors are tied with `aria-describedby`, and invalid fields get `aria-invalid`. Autocomplete tokens are set.
- A failed submit shows an error summary (`role="alert"`, announced by screen readers) with links to each field.
- Radio groups use `fieldset`/`legend`, the stepper uses `aria-current="step"`, and dynamic changes use polite live regions.
- Visible focus ring, contrast ≥ 4.5:1, plus `prefers-reduced-motion`, forced-colors and print styles.
- `e2e/accessibility.spec.ts` runs axe-core (WCAG 2.0–2.2 A/AA + best-practice) on every page and error state at
  375px and 1280px, plus keyboard/focus/announcement checks. Automated checks do not replace a manual screen-reader pass.

## Known behaviour (unchanged from the Angular app)

Fields are validated when they lose focus. If you leave a required field empty and then click a button below it,
the error message appears on mousedown and pushes the button down, so the click can be lost. The Angular version
behaves the same way at normal click speed.

The following two behaviours are kept on purpose for strict 1:1 parity with the Angular app. Both are weaker for
keyboard and screen-reader users and could be improved later:

- **Error summary focus.** On the first failed submit, focus stays on the submit button; screen readers still
  announce the summary because it is a `role="alert"`. From the second failed submit on, the summary receives focus.
  (In Angular this came from the summary's `@ViewChild` not existing yet on the first submit.)
- **Sign in / Create account toggle.** Switching modes replaces the toggle button, so keyboard focus returns to the
  start of the page (`<body>`).
