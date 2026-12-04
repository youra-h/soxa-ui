# Soxa UI CLI

The CLI ships with its own npm version and the `cli` release scope. See
[build and release rules](../../docs/agents/build.md#independent-component-cli).

## Catalog and templates

- The public API contract supplies component IDs, adapter exports and selectors.
  `npm run generate:cli` projects it into `catalog.json`. Update
  `npm run generate:api` output and the reviewed export inventory as needed when
  adding a public component or part, then regenerate the catalog. Keep the
  generated catalog in the component PR.
- `npm run check:cli-catalog` checks the generated file and coverage against the
  reviewed export inventory. LocaleProvider is an adapter component with no
  descriptor and is declared in the generator.
- The default template imports and re-exports the public component in a local
  module. Preserve generics, compound members, props, events, slots and native
  registration. Add a dedicated template only when its API and behavior can be
  demonstrated in a consumer project. Register it in `templates.mjs`.
- Use only public package imports in copied files. Keep writes under the chosen
  project directory and preserve an existing file on repeated `add`.

Run `npm run test:cli`, `npm run check:cli-catalog` and
`npm run check:cli-package` for catalog or template changes.
The [catalog skill](../../.agents/skills/soxa-cli-catalog/SKILL.md) describes the
component workflow.
