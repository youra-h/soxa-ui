# Soxa UI CLI

Copy component templates into an existing project with a Soxa UI adapter.
The copied files import the adapter and can be edited in your project.
Configure a Soxa theme in the application to style the components.

```sh
npx @soxa-ui/cli add button
npx @soxa-ui/cli add checkbox
npx @soxa-ui/cli add tabs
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
button as `BaseButton`, or `src/shared/ui/AppTabs.ts`, which exports the original
Tabs component under the application's name. Most entries generate a local
TypeScript module so the adapter's generics, compound exports, props, events
and slots are available to the app. Button and Vue Checkbox ship with example
implementations. Vue Checkbox uses `v-model` for its boolean value and requires
a `label` prop. Both `check-box` and `checkbox` select the same entry.

The default directory is `src/components/ui` or `src/app/components/ui` for
Angular. Choose a directory relative to the project. The default component
prefix is empty and the default import prefix is `Soxa`. Use distinct prefixes
starting with an uppercase ASCII letter and containing only ASCII letters and
digits. Angular and Web Components use kebab-case filenames. A TypeScript alias
keeps the adapter's registered selector or tag. The Angular Button example
defines a wrapper with the `app` selector prefix by default. The Web Components
Button example exports a `createButton` factory.

Running `add` for an existing file leaves it intact. Use `soxa --help` for the
command syntax and `soxa --version` for the installed CLI version.
