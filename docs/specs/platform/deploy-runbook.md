# Deploy runbook: Blackjack Strategy Lab on Netlify

Owner: Skye · Date: 2026-12-01 · Applies to: the first draft (static SPA, ADR 0005)

**What gets deployed:** the `dist/` folder made by `npm run build` (`tsc -b && vite build`).
There are no functions, no environment variables and no secrets. The browser calls
`https://deckofcardsapi.com` directly. All Netlify settings live in [`netlify.toml`](../../../netlify.toml)
at the repo root, and they win over anything typed into the Netlify UI.

| Setting | Value | Where it's set |
|---|---|---|
| Build command | `npm run build` (+ writes `dist/version.json`) | `netlify.toml` |
| Publish directory | `dist` | `netlify.toml` |
| Node version | 22 (latest 22.x, which is 22.12 or later) | `netlify.toml` (`NODE_VERSION`) and `.nvmrc` |
| Production branch | `main` | Netlify UI (default when you pick `main`) |
| Environment variables | none | |

You need a free Netlify account. Pick **one** option. Option A is recommended: every push deploys by itself,
every pull request gets a preview link, and rollback is one click.

---

## Option A: connect the GitHub repo (recommended)

1. Make sure the code is pushed to `main` on GitHub.
2. Go to https://app.netlify.com and log in (GitHub login is easiest).
3. Click **Add new site** (it may be labelled **Add new project**) → **Import an existing project** → **GitHub**.
   Authorise Netlify for GitHub if asked, and give it access to this repository.
4. Pick the repository.
5. On the settings screen:
   - **Branch to deploy:** `main`.
   - Build command and publish directory should already show `npm run build...` and `dist`
     (read from `netlify.toml`). If the fields are empty, that's fine, the file still wins. Don't add env vars.
6. Click **Deploy**. The first build takes 1-3 minutes. Watch it under **Deploys**.
7. When it says **Published**, click the `https://<random-name>.netlify.app` link.
   You can rename the site under **Site configuration → Change site name**.

From now on: every push to `main` deploys to production automatically, and every pull request gets its own
preview URL (`deploy-preview-<n>--<site>.netlify.app`) that never touches production.

**If the build fails:** open the failed deploy and read the log. Most likely causes: a TypeScript error
(`tsc -b` fails, so fix it in code and push again) or a wrong Node version (the log prints `Now using node v22...`;
it must be 22.12 or later). A failed build never replaces the live site.

---

## Option B: drag and drop the `dist/` folder

Use this for a quick one-off. There are no automatic deploys or previews.

1. On your computer, with Node 22.12 or later (`node -v`; with nvm, run `nvm use` in the repo, which reads `.nvmrc`):
   ```bash
   npm ci
   npm run build
   printf '/*  /index.html  200\n' > dist/_redirects
   ```
   The last line is needed because drag and drop only uploads files, without a build, so the SPA fallback
   from `netlify.toml` may not be applied. `_redirects` inside `dist/` is the documented way to get it.
   (The cache and security headers from `netlify.toml` are also only guaranteed with Option A.)
2. Go to https://app.netlify.com/drop (or **Add new site → Deploy manually**) and drag the **`dist` folder itself**
   (not the repo folder, not its contents) onto the page.
3. Wait for **Published** and open the link.

To update later: rebuild, re-create `_redirects`, open the site → **Deploys**, and drag the new `dist` folder onto
the drop area there (so it goes to the same site instead of a new one).

---

## How to verify (after any deploy, about 3 minutes)

1. **Loads:** open the site URL. The lab appears, with no blank page. Open DevTools (F12) → **Console**: no red errors.
2. **Refresh on a sub-route:** if the app has pages (for example `/simulate`), open one and press refresh. It must show
   the app, not a Netlify "Page not found". Also try a made-up path like `/does-not-exist`: you should get the app, not a
   Netlify 404. That proves the SPA fallback works.
3. **Play a hand:** place a bet, deal, hit or stand until the round ends. Card images should load from deckofcardsapi.com.
   If the API is down the game still works with local cards (it falls back by design).
4. **Run a sim:** start a small simulation (for example 10,000 rounds). The progress moves and results appear.
   This proves the Web Worker loads.
5. **Build info (Option A only):** open `/version.json`. It shows the commit that is live, for example
   `{"commit":"3f2a...","context":"production"}`. Compare with the latest commit on GitHub.
6. **Security policy check:** in the Console, look for messages mentioning `Content-Security-Policy-Report-Only`.
   The policy is in report-only mode, so it cannot break anything. If you see none after steps 3 and 4,
   tell Skye, who can switch it to enforcing. If you see some, send them to Skye.

## How to roll back (instant, no rebuild)

Netlify keeps every deploy. Rolling back just republishes an older one.

1. Open the site in Netlify → **Deploys**.
2. Click the last deploy that worked (the list shows time and commit message).
3. Click **Publish deploy**. The old version is live within seconds. Re-run "How to verify" step 1.
4. **Option A only:** click **Lock to stop auto publishing** (it may be under Deploys → Deploy settings),
   so the next push to `main` doesn't replace your rollback while the bug is fixed.
5. Report the problem (what you saw, the deploy that broke it). The fix goes on a branch with a pull request, and is
   checked on its deploy preview.
6. When the fix is merged and verified, click **Unlock** (start auto publishing) and publish the newest deploy.

For Option B, rolling back works the same way (steps 1-3), as every dropped folder is kept as a deploy.

## Environment variables

None are needed. Don't add any. If a future feature needs a secret, it is set in the Netlify UI
(**Site configuration → Environment variables**), never in `netlify.toml` or the repo, and only after an ADR.

## How to undo this setup

- Remove the site: **Site configuration → General → Delete this site**. GitHub and the repo are not affected.
- Remove the config: delete `netlify.toml` and `.nvmrc` from the repo. The app itself does not depend on them.
