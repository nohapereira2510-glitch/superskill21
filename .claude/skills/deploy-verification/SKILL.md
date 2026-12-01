---
name: deploy-verification
description: "Smoke-test Netlify deploy previews and production after each deploy. Use when a deploy or preview URL is ready."
user-invocable: false
---

# Deploy verification

On every deploy preview, then on production after a release:
1. The site loads at the URL. No console errors. The correct build (commit hash in the footer or `/version.json`).
2. Deep link refresh works (for example `/simulate` reloads without a 404, which proves the SPA redirect).
3. Play mode: a hand deals with real Deck of Cards API cards. Blocking the API shows the fallback notice and play continues.
4. Sim mode: a 10k-hand run completes and shows results.
5. Headers: assets get long-cache headers and `index.html` doesn't.
6. Run the e2e smoke subset against `BASE_URL`, and Lighthouse on mobile.
Report a pass or fail per item, with the URL and commit, in the release-readiness report.
