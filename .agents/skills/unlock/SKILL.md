---
name: unlock
description: Recover a stopped soxa-ui task when explicitly requested. Use when the owner explicitly invokes this command; not for unrelated coding work.
---

Only proceed when the owner confirms the previous run stopped. Run `npm run agent -- unlock <id>` to release its recorded local locks. Preserve the branch, files and unknown locks. Check the ClickUp task and report any remaining `on` tag for manual removal. Do not call handoff, change status or stop processes.
