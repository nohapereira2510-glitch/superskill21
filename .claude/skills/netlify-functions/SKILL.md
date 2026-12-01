---
name: netlify-functions
description: "When and how to use Netlify Functions and background functions, and their limits. Use only when an ADR says the lab needs server-side code."
user-invocable: false
---

# Netlify Functions (not needed for the POC; verify limits at https://docs.netlify.com/functions/overview/)

- Location: `netlify/functions/<name>.ts` (or `.mts`), modern handler: `export default async (req: Request, context) => new Response(...)`. Optional `export const config = { path: "/api/name" }` for a custom route.
- **Limits:** synchronous functions have a short execution time limit (seconds, not minutes). **Background functions** (file name ends in `-background`) run for up to ~15 minutes and return 202 immediately. Check current limits before designing around them.
- **Good uses here, only through an ADR:** a proxy or cache for the Deck of Cards API, saving and sharing simulation results (with Netlify Blobs).
- **Bad use:** running big simulations server-side. They stay in the browser's Web Worker.
- Secrets go in Netlify environment variables (UI or `netlify env:set`), never in code.
- Test locally with `netlify dev`.
