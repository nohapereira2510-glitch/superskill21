---
name: netlify-toml-config
description: "Write netlify.toml with build settings, SPA redirect, headers and deploy contexts. Use when creating or editing netlify.toml."
user-invocable: false
---

# netlify.toml

```toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "22"

# SPA: serve index.html for client-side routes (static files still win)
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/assets/*"            # Vite's hashed assets
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"

[[headers]]
  for = "/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
    X-Frame-Options = "DENY"

[context.deploy-preview]
  command = "npm run build -- --mode preview"   # e.g. enables ?seed= test hooks
```
- If a Content-Security-Policy is added, allow `connect-src https://deckofcardsapi.com` and `img-src https://deckofcardsapi.com`.
- Never put secrets in this file.
