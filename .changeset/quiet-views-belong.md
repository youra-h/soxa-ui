---
'@soxa-ui/core': minor
'@soxa-ui/theme-oren': minor
'@soxa-ui/theme-burg': minor
'@soxa-ui/theme-base': patch
---

Move theme view choices into optional per-component /views catalogues without
loading them from /setup. Burg adds transparent none views for button-style
controls and Tags, preserving keyboard focus styling.

Breaking for custom themes: Accordion, ListBox and Tags now use IAccordionViews,
IListBoxViews and ITagsViews instead of inheriting IButtonViews. Declare their
values explicitly, or leave a registry empty and omit view to use the CSS default.
See [the 1.2.0 upgrade guide](https://github.com/youra-h/soxa-ui/blob/main/docs/upgrade/1.2.0.md).
