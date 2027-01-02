# Theme cascade browser checks

Build both CSS workspaces and run the checks from the repository root.

```sh
npm run build:css --workspace=@soxa-ui/theme-oren
npm run build:css --workspace=@soxa-ui/theme-burg
node tools/theme-cascade/browser.mjs
```

By default the checks launch Playwright Chromium. Set
`SO_THEME_CHROMIUM_CHANNEL=chrome` to use an installed Chrome. Install the
matching Playwright engine and use `--browser firefox` or `--browser webkit`
to check the other engines. The runner reports computed styles, differences,
and representative screenshots in `dist/artifacts/theme-cascade/<browser>`.

The server serves the CSS entry points and their imports as emitted.
The fixture uses the public Button and Select panel markup. It covers both
stylesheet orders, eager and delayed loading, whole and component entries,
sibling and nested theme boundaries, a panel that carries its own theme,
and an in-place theme switch. Radius probes verify declaration priority for
Tailwind 4, a CSS extension and unlayered application CSS. The panel fixture
exercises the CSS boundary at the portal destination. A framework test is
needed to cover how the panel receives that attribute in a real portal.

To measure the original package pair, copy each theme's emitted CSS to
`<directory>/oren` and `<directory>/burg`, including relative imports, and run

```sh
node tools/theme-cascade/browser.mjs --baseline --css-dir <directory>
```

Baseline mode records regressions without failing the run and uses the whole
entries available in both original packages. Regular runs require both whole
and component entries and fail on any difference. Use `--out <directory>` to
choose a different evidence directory.
