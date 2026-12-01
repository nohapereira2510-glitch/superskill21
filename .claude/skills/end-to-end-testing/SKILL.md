---
name: end-to-end-testing
description: "Playwright end-to-end tests for core flows, screenshots and deploy-preview runs. Use when writing or running browser tests."
user-invocable: false
---

# End-to-end testing (Playwright)

- Config: `baseURL` from `process.env.BASE_URL` (local `vite preview` by default, or a Netlify preview URL). Run with `--trace off` unless debugging.
- **Determinism:** the app accepts a `?seed=123&shoe=local` query in non-production builds, so e2e hands are scripted. Use `page.route` to mock the Deck of Cards API (success, 404 and timeout cases).
- **Core specs:** play a full hand · double · split (including aces) · insurance prompt · API failure → fallback notice · configure rules · run a 10k-hand sim and see results · keyboard-only hand.
- Prefer role-based locators (`getByRole("button", { name: "Hit" })`) over CSS selectors.
- Screenshots at key states (deal, settled, results) in light and dark at 390px and 1440px, for Iris's visual QA.
