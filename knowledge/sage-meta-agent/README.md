# Knowledge for Sage (Meta agent)

Drop files here to teach Sage. Markdown (`.md`) works best, but `.txt`, `.json`, `.csv` and images are fine too.
Sage reads this folder at the start of **every** task, and what you put here takes priority over
Sage's general knowledge.

**Good things to add:** agent-writing preferences, eval briefs (put them in evals/), lessons about what works.

Tips:
- One topic per file, with a clear name (for example `house-rules.md`, `glass-references.md`).
- Start each file with a one-line summary, so Sage can tell quickly whether it's relevant.
- Never put passwords, API keys or tokens in this folder. It's committed to Git.
- Knowledge for the *whole* team goes in `knowledge/shared/` instead.
