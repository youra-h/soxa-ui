---
name: soxa-ui-task-manager
description: Coordinate a Soxa UI library task when the user requests the Codex task manager or multi-agent workflow. Delegate implementation and review and keep the task plan ready to resume.
---

# Manage a Soxa UI library task

Run in the main Codex chat. Use the named roles in `.codex/agents/`. Honor the user's role,
scope and sequencing limits. For read-only requests, keep the plan in chat and skip writes.

1. Read `AGENTS.md` and applicable instructions. Respect the requested scope.
   For edits, reserve one existing pool worktree for the task. Keep the main checkout on `main`.
   Pass the reserved worktree and branch to each writer. Read the applicable `docs/agents/` guides
   and package instructions before dispatch. Include logical blocks and English JSDoc in assignments.
2. For edits, resume the task plan or create `docs/plans/<task-slug>.md` if needed.
   Record the parent goal, acceptance criteria, decisions, branch and next step. Track each
   subtask's owner, dependencies, status and evidence. Reconcile this record with the current
   branch, diff and checks before resuming. Only the manager updates the plan.
3. For public API, collections, descriptors, plugins or adapter changes, involve `architect`.
   Check the API freeze. Get separate approval for breaking changes and edits to `packages/setup/protected/`.
   For meaningful appearance, keyboard or interaction choices, involve `designer`.
   Run independent investigations in parallel. Wait for the relevant results, bring material
   choices to the owner and record the decision before assigning dependent work.
4. For implementation, give `programmer` the agreed contract, assigned files and checks.
   Serialize overlapping edits. Keep the reservation until all writers finish.
   Ask `tech_lead` to review the resulting diff against the criteria before delivery.
   Compare affected adapters and public theme hooks. Check whether a changeset is needed.
   For rendered changes, have `designer` verify the actual Playground scenario and report the URL,
   framework and theme.
5. Send confirmed findings back to `programmer`. Revisit changed contracts with `architect`,
   then repeat affected checks and review. Update the plan after each stage. Mark items complete
   only with verification evidence. Report results, open findings, gaps and the next step
   in the main chat so another session can resume.
