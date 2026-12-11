# Insurance Enrolment – Frontend

Angular 22 (standalone components, signals, reactive forms) app for enrolling in a life insurance policy.
Backend: `agent-sandbox-backend` (Spring Boot + MongoDB).

Pages: **Sign in** (or create account) → **Personal info** → **Coverage** → **Beneficiary** → **Review** → **Confirmation**, plus **Sign out**.

## Run

```bash
npm install
npm start        # http://localhost:4200, /api is proxied to http://localhost:8080 (proxy.conf.json)
npm test         # unit tests (Vitest)
npm run build    # production build
```

Start the backend first (see its README). Demo login: `demo@example.com` / `Password123!`.

## Accessibility (WCAG 2.2 AA)

- Mobile-first layout, 44px touch targets, text resizes with user font size.
- Skip link, landmarks, one `h1` per page; focus moves to the `h1` and the page title is announced on every route change.
- Every input has a visible label; hints and errors are tied with `aria-describedby`, invalid fields get `aria-invalid`; autocomplete tokens set (1.3.5).
- Failed submits show an error summary that receives focus, with links to each field.
- Radio groups use `fieldset`/`legend`; stepper uses `aria-current="step"`; dynamic changes use polite live regions.
- Visible focus ring, contrast ≥ 4.5:1, `prefers-reduced-motion`, forced-colors and print styles.
- Checked with axe-core (WCAG 2.0–2.2 A/AA + best-practice rules): no violations on any page at 375px wide, including error states. Automated checks do not replace a manual screen-reader pass.

## Notes

The session token is kept in `sessionStorage` (cleared when the tab closes) and sent as a Bearer token.
