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
2. Record the first compatible stable adapter version for each new ID in
   `tools/cli-package/min-adapter-versions.json` before running `npm run generate:cli`.
   Commit the generated catalog with the component and check that
   `soxa list --framework <framework>` reports the entry wherever the adapter exposes it.
3. Generate an editable composition with the source adapter export available
   under the app's name. Add a dedicated template if the component requires
   explicit inputs or composition. Let the theme set `variant` and `view`.
4. Run `npm run test:cli`, `npm run check:cli-catalog` and
   `npm run check:cli-package` and `npm run check:cli-consumers`.

The CLI has a separate Changesets scope. Component delivery does not start
a CLI release.
