# Soxa UI CLI

Copy component templates into an existing project with a Soxa UI adapter.
The copied files import the adapter and can be edited in your project.
Configure a Soxa theme in the application to style the components.

```sh
npx @soxa-ui/cli add button
npx @soxa-ui/cli add checkbox
```

Button supports Vue, React, Solid, Svelte, Angular and Web Components.
Checkbox supports Vue. The CLI reads the adapter name from the current project's
`package.json`. If multiple adapters are declared, select one with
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
button as `BaseButton`. Vue Checkbox uses `v-model` for its boolean value and
requires a `label` prop.

The default directory is `src/components/ui` or `src/app/components/ui` for
Angular. Choose a directory relative to the project. The default component
prefix is empty and the default import prefix is `Soxa`. Use distinct prefixes
starting with an uppercase ASCII letter and containing only ASCII letters and
digits. Angular uses kebab-case filenames and selectors, with `app` as the
default selector prefix. Web Components uses kebab-case filenames and a
`createButton` factory.

Running `add` for an existing file leaves it intact. Use `soxa --help` for the
command syntax and `soxa --version` for the installed CLI version.
