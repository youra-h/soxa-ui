---
'@soxa-ui/core': patch
'@soxa-ui/plugins': patch
'@soxa-ui/setup': patch
'@soxa-ui/vue': patch
'@soxa-ui/react': patch
'@soxa-ui/solid': patch
'@soxa-ui/svelte': patch
'@soxa-ui/angular': patch
'@soxa-ui/webc': patch
'@soxa-ui/theme-base': patch
'@soxa-ui/theme-oren': patch
'@soxa-ui/theme-burg': patch
'@soxa-ui/cli': patch
---

Add PinInput for positional PIN and OTP entry across all six adapters. Configure length, accepted characters, format masks, password presentation, and OTP autocomplete. Preserve empty positions during editing and submit one form value. Add Oren and Burg styling, gap and cell width variables, and CLI catalog discovery.

Expose PinInput setup and presentation through all six adapter authoring entries, document its positional API, and register component-specific theme variants.
