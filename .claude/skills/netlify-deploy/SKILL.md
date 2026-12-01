---
name: netlify-deploy
description: "Set up a Netlify site for the Vite React app with Git-based continuous deployment. Use when connecting the repo or configuring builds."
user-invocable: false
---

# Netlify deploy (verify current UI and steps at https://docs.netlify.com)

- **Connect:** in the Netlify app, Add new site → Import from Git → GitHub → choose the repo. The user does this or approves it, since it needs their Netlify account.
- **Build settings** (also in netlify.toml, which wins): build command `npm run build`, publish directory `dist`, Node version pinned through `NODE_VERSION` or `.nvmrc`.
- **Production branch:** `main`. Every push to main deploys to production. Every pull request gets a deploy preview, and other branches can get branch deploys.
- **POC needs:** no environment variables, functions or forms. The Deck of Cards API is called directly from the browser.
- Add a build-info file (for example generate `dist/version.json` with the commit `COMMIT_REF`, which Netlify provides during builds), so Quinn can verify deploys.
