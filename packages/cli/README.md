# Soxa UI CLI

Copy component templates into an existing project with a Soxa UI adapter
in the `^1.3.0` range. CLI 0.0.3 adds ButtonGroup, ButtonGroupItem and MenuButton.
These templates require a Soxa UI adapter in the `^1.4.1` range.
CLI 0.0.4 adds `slider-item` for adapters in the `^1.4.2` range. The existing
`slider` template still works with adapters in the `^1.3.0` range.
The copied files import the adapter and can be edited in your project.
Configure a Soxa theme in the application to style the components. Each theme
defines the allowed `variant` and `view` values for each component. Generated
templates leave both properties unset so the app can use its theme's defaults.

```sh
npx @soxa-ui/cli add button
npx @soxa-ui/cli add checkbox
npx @soxa-ui/cli add tabs
npx @soxa-ui/cli add pin-input
```

The catalog covers public components, including separately exported parts, for
Vue, React, Solid, Svelte, Angular and Web Components. Run
`npx @soxa-ui/cli list` for component IDs or add `--framework vue` to see what
that adapter provides. The CLI reads the adapter name from the current project's
`package.json` when adding a component. If multiple adapters are declared, select one with
`--framework vue`, `react`, `solid`, `svelte`, `angular` or `webc`.

Place an optional `soxa.json` next to `package.json`:

```json
{
  "componentsDir": "src/shared/ui",
  "componentPrefix": "App",
  "importPrefix": "Base"
}
```

With Vue this creates `src/shared/ui/AppButton.vue`, which imports the Soxa
button as `BaseButton`. The default export is an editable local wrapper. Its
render function forwards attributes, listeners and slots, and its prop, event
and slot types come from the adapter. The named `AppButton` export is the
original component. Use the named export for the adapter's own ref or compound
members such as `AppTabs.Item`.

Vue Checkbox and LocaleProvider have dedicated templates. Checkbox uses
`v-model` and a `label` prop. Both `check-box` and `checkbox` select the same entry.

React and Solid expose the editable composition as `AppButtonTemplate` and
the original as `AppButton`.

Svelte exposes the composition as the default export. When the adapter supports
`bind:ref`, the wrapper forwards the component root and clears the binding on
unmount. For `AppInput`, the root is the wrapper around the native input.

Angular exposes both `AppButtonTemplateComponent` and the original
`AppButtonComponent`. Use the latter on `<button so-button>` for all native
inputs, outputs and projected slots. Angular lists available parts to add
when you generate a compound owner such as `tabs`. Web Components exposes a
`createAppButton` factory and the original `AppButtonElement`. The factory
runs the optional configuration callback before appending DOM nodes and
strings in order. Strings are added as plain text, so you can write
`createAppButton(undefined, 'Save')`.

The default directory is `src/components/ui` or `src/app/components/ui` for
Angular. Choose a directory relative to the project. The default component
prefix is empty and the default import prefix is `Soxa`. Use distinct prefixes
starting with an uppercase ASCII letter and containing only ASCII letters and
digits. Angular and Web Components use kebab-case filenames. The original
exports keep their registered selectors and tags. For example, an Angular
component prefix of `App` creates the selector `app-button-template` for the
local composition while the original still uses `so-button`.

Running `add` for an existing file leaves it intact. Use `soxa --help` for the
command syntax and `soxa --version` for the installed CLI version.

## Developing the catalog

After building the monorepo, run `npm run check:cli-consumers -- --local`.
This installs tarballs of the current library into clean projects and checks all
catalog templates with each adapter, with and without themes. PR CI uses this mode
so new components can be checked before their first publication. The local mode
generates the CLI entry before installing prerelease adapters; it does not claim
that the released CLI version floor accepts those prereleases.

Record each template's first compatible stable adapter version in
`tools/cli-package/min-adapter-versions.json`, then run `npm run generate:cli`.
The default `npm run check:cli-consumers` uses the highest minimum in the generated
catalog to install the exact published adapter version for all fixtures. The release
workflow runs this check, so publish any required library API before releasing the CLI.
