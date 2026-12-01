---
name: netlify-rollbacks
description: "Roll back a bad production deploy instantly and lock deploys. Use when production breaks or before a risky release."
user-invocable: false
---

# Rollbacks (verify the UI labels at https://docs.netlify.com)

- Every deploy is immutable and kept. **To roll back:** Site → Deploys → choose the last good deploy → **Publish deploy**. It's instant, with no rebuild.
- **Lock** auto-publishing (stop auto publishing) while you investigate, so new pushes don't overwrite the rollback. Unlock after the fix is verified on a preview.
- CLI alternative: deploy a known-good build manually with `netlify deploy --prod --dir dist` from the good commit (only with the user's approval).
- Runbook entry: symptoms → roll back → lock → open a bug (Quinn) → fix on a branch → verify the preview → unlock and merge.
