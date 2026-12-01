---
name: status-reporting
description: "Short, plain-language status updates and decision requests for the user. Use when reporting progress or asking the user to decide."
user-invocable: false
---

# Status reporting

Format:
```
**Done:** <what finished, with file links>
**In progress:** <who's doing what>
**Next:** <what happens next>
**Need from you:** <one decision, framed as options with a recommendation, or "nothing">
```
Rules:
- Lead with outcomes, not process. Under 150 words unless asked.
- No jargon. Explain any term the user hasn't used.
- Report failures plainly ("Quinn found 3 rule bugs. Kai is fixing them.").
- Ask for at most one or two decisions at a time, each with a recommended default.
