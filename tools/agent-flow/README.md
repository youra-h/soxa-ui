# ClickUp and worktree tools

The ClickUp MCP server and CLI run on Node.js without additional runtime dependencies.

## Start here

1. Store a personal ClickUp token in the process environment as `CLICKUP_TOKEN`, or in the private user file `~/.config/soxa-agent-flow/credentials.json` as `{"CLICKUP_TOKEN":"pk_..."}`. Never commit it. `CLICKUP_CREDENTIALS_FILE` can select a different file. The environment wins. No runtime reads from provider settings.
2. `config.json` contains this project's Space/team/owner IDs and exact status names. `CLICKUP_CONFIG` may select another file. Space-wide queries include new lists; an empty spaceId selects listId instead. Never change Space statuses as part of client setup.
3. Run `npm run agent:setup` in the code checkout. It generates ignored `.codex/config.toml` with absolute local paths and installs `.githooks/commit-msg` through repository-local core.hooksPath. It refuses unrelated existing configuration instead of overwriting it. The commit hook enforces English messages and rejects Claude/Anthropic attribution for all Git clients. It does not claim to intercept arbitrary worktree commands.
4. Run `npm run agent -- doctor`: validates credentials with read-only requests and checks the planning queue and local pool. It prints counts, not task contents or the token.
5. Reload/restart the AI host to load a new MCP connection. Existing sessions may retain their old tool catalog. Use the CLI fallback until a fresh connection is available.

## Connecting a client

The root `.mcp.json` describes the standard stdio launch for clients that support that format, from the repository root:

```json
{ "mcpServers": { "clickup": { "command": "node", "args": ["tools/agent-flow/clickup-mcp.mjs"] } } }
```

For other clients configure command `node`, the absolute path to clickup-mcp.mjs, and the repository working directory. No credentials belong in that manifest. Codex's generated project configuration is a local adapter; the server and credentials do not depend on it.

CLI fallback for a missing MCP connection:

```sh
npm run agent -- tools
npm run agent -- call clickup_get_task --input task.json
```

`task.json` contains `{"task_id":"<id>"}`. The same validation and tool implementation serve MCP and CLI. Use write tools only when the owner has requested the corresponding ClickUp operation.

## Existing worktree pool and leases

Run `npm run agent -- help` to see the CLI commands. Use `npm run agent -- pool` to inspect existing sibling worktrees. The main checkout and soxa-conflicts stay outside this pool.

- `acquire <id> --write` reserves a task and an existing worktree. Check the returned workspace and preserve unfinished changes on an existing task branch.
- `acquire <id>` reserves just the task. Use `lease-workspace <token>` if it later needs a worktree.
- `release <token>` releases the local locks owned by that token.
- `unlock <id>` recovers recorded locks only after the owner confirms the previous run stopped. It leaves the ClickUp status and `on` tag unchanged.

Local mkdir locks coordinate runs sharing this Git directory, not separate machines. The ClickUp `on` tag uses separate read and write requests, so it cannot guarantee exclusive access across machines. Missing/unreadable blockers remain blocked. Unknown lock contents are never recursively deleted. Commands do not merge, rebase, force-push, publish packages or reset worktrees.

## Validation

Run `npm run test:agent-flow` for isolated CLI, ClickUp, MCP, worktree and commit hook checks. Tests use mocked requests and temporary repositories.

[Release preparation](release.md) requires a separate owner request.
