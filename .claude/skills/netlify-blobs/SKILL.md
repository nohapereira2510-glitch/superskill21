---
name: netlify-blobs
description: "Key-value and file storage on Netlify Blobs for saved results, if a later feature needs it. Use when an ADR adds persistence."
user-invocable: false
---

# Netlify Blobs (later features only; verify the API at https://docs.netlify.com/blobs/overview/)

- Package: `@netlify/blobs`. Used from Netlify Functions (or the build):
```ts
import { getStore } from "@netlify/blobs";
const store = getStore("sim-results");
await store.setJSON(runId, result);                 // write
const saved = await store.get(runId, { type: "json" }); // read
```
- Possible use: share a simulation result by link (`/r/<runId>`). A function writes it, and a function reads it.
- Keep entries small (downsampled series). Validate the input size and shape in the function. No personal data.
- Access goes only through functions. Never expose write access to the browser directly.
