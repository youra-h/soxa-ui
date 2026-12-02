---
'@soxa-ui/core': major
'@soxa-ui/setup': major
'@soxa-ui/angular': major
'@soxa-ui/react': major
'@soxa-ui/solid': major
'@soxa-ui/svelte': major
'@soxa-ui/vue': major
'@soxa-ui/webc': major
---

Replace Splitter's `thumb` option with `view`. Use `view="none"` or `splitter.view = 'none'` to hide the grip, omit the option to restore the theme default, and use `change:view` for updates. See the [Splitter grip migration](docs/upgrade/splitter-view.md).
