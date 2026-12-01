---
name: netlify-cli
description: "Netlify CLI commands for local dev, linking, manual deploys and environment variables. Use when working with Netlify from the terminal."
user-invocable: false
---

# Netlify CLI (verify at https://cli.netlify.com)

- Install: `npm i -D netlify-cli` (or use `npx netlify`). Log in: `netlify login` (the user's account, interactive).
- `netlify link`: connect the local folder to the site.
- `netlify dev`: local server with redirects, headers and functions applied, the closest thing to production.
- `netlify build`: run the Netlify build locally.
- `netlify deploy --dir dist`: a **draft** deploy (a unique URL, not production).
- `netlify deploy --prod --dir dist`: a **production** deploy. Only with the user's explicit approval.
- `netlify env:list` / `netlify env:set KEY value`: environment variables (never commit secrets).
- `netlify status`: shows the linked site and account.
