# Soxa UI CLI

The CLI ships with its own npm version and the `cli` release scope. See
[build and release rules](../../docs/agents/build.md#independent-component-cli).

## Catalog and templates

- The public API contract supplies component IDs, adapter exports and selectors.
  `npm run generate:cli` projects it into `catalog.json`. Update
  `npm run generate:api` output and the reviewed export inventory as needed when
  adding a public component or part, then regenerate the catalog. Keep the
  generated catalog in the component PR.
- Record the first compatible stable adapter version for each template ID in
  `tools/cli-package/min-adapter-versions.json`. The generator requires an explicit
  minimum for every ID. Keep existing minimums when adding unrelated templates.
- `npm run check:cli-catalog` checks the generated file and coverage against the
  reviewed export inventory. LocaleProvider is an adapter component with no
  descriptor and is declared in the generator.
- Emit an editable composition and retain the original adapter export under the
  app's name for its complete contract, including refs, compound members and
  native registration. Put any component-specific template in `templates.mjs`.
- Let the selected theme own `variant` and `view`. Shared templates must compile
  without a theme and must leave these props unset unless supplied by the app.
- Use only public package imports in copied files. Keep writes under the chosen
  project directory and preserve an existing file on repeated `add`.

Run `npm run test:cli`, `npm run check:cli-catalog`, `npm run check:cli-package`
and `npm run check:cli-consumers` for catalog or template changes.
After a library API addition, build the packages and run `npm run check:cli-consumers -- --local` for the whole catalog against current tarballs, as PR CI does.
The default consumer check and the release gate use exact published versions. The consumer
check uses the highest minimum in the generated catalog for the full set of templates.
The [catalog skill](../../.agents/skills/soxa-cli-catalog/SKILL.md) describes the
component workflow.
