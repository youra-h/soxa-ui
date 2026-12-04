---
name: soxa-cli-catalog
description: Maintain the Soxa CLI component catalog and editable templates. Use when adding or exposing a public Soxa component or part, changing adapter availability, or editing what soxa add generates.
---

# Maintain the Soxa CLI catalog

Read [CLI agent instructions](../../../packages/cli/AGENTS.md). For a new
library component, follow [add-soxa-component](../../../.github/skills/add-soxa-component/SKILL.md)
for the model, adapters, exports and API contract.

1. If a public component or part changed, update the reviewed export inventory
   and regenerate the API contract through `npm run generate:api`. Check the
   ID and actual adapter exports in `docs/api/generated/contract.json`.
2. Run `npm run generate:cli`. Commit the generated catalog with the component
   and check that `soxa list --framework <framework>` reports the entry wherever
   the adapter exposes it.
3. Use the default local module for a new entry. If the task calls for a dedicated
   composition, follow an existing template in `packages/cli/templates`, register
   it in `templates.mjs` and build an example using the generated source. Keep
   the adapter's public behavior and test the requested customization.
4. Run `npm run test:cli`, `npm run check:cli-catalog` and
   `npm run check:cli-package`.

The CLI has a separate Changesets scope. Component delivery does not start
a CLI release.
