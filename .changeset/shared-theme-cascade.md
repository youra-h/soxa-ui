---
'@soxa-ui/theme-base': minor
'@soxa-ui/theme-oren': minor
'@soxa-ui/theme-burg': minor
---

Use a single cascade for full and per-component stylesheets and isolate Oren and Burg with native CSS `@scope`.

Import Base directly without a layer wrapper. Move overrides from top-level `so.*` and `so.burg` to application styles after `components.so` or to unlayered CSS. Remove custom theme scoping and set `data-so-theme` on each theme boundary, including detached panels. Use Chrome or Edge 118+, Firefox 146+ or Safari 17.4+. Upgrade Safari 26.0–26.3 to 26.4+ for form controls. Safari versions before 27 have limitations on slotted content.
