---
name: netlify-deploy-previews
description: "Use branch and pull-request deploy previews for review before merging. Use when setting up the review workflow."
user-invocable: false
---

# Deploy previews

- Every pull request gets a unique preview URL (`deploy-preview-<n>--<site>.netlify.app`), which updates on each push.
- **Review workflow:** Remy or Kai open a PR → Netlify builds a preview → Quinn runs deploy-verification and e2e against it → Juno and Iris review feel and visuals there → Morgan accepts → merge → production deploys.
- Branch deploys (optional) can be turned on for long-lived branches, such as a `staging` branch.
- Use `[context.deploy-preview]` in netlify.toml for preview-only build flags (test hooks), never shipped to production.
- Optional: the Lighthouse build plugin (`@netlify/plugin-lighthouse`) reports scores on each deploy.
