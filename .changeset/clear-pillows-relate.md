---
'@soxa-ui/theme-burg': minor
---

Replace Burg-specific palette variables with the shared Oren color-token names. Burg now supplies accent, positive, negative, caution, and neutral scales in both schemes, and its components use those scales and the shared semantic tokens.

Upgrade custom styles: replace --so-burg-surface with --so-component-surface, --so-burg-text with --so-component-text, --so-burg-muted with --so-neutral-500, and --so-burg-border / --so-burg-neutral-300 / --so-burg-neutral-400 with the corresponding --so-neutral-300 / --so-neutral-400 steps. Replace --so-burg-progress-accent / --so-burg-positive / --so-burg-danger / --so-burg-caution with --so-accent-700 / --so-positive-700 / --so-negative-700 / --so-caution-700. Use --so-component-focus-ring as a color in an outline declaration, --so-component-knob for control thumbs, and --so-component-veil for backdrop color. Replace row-highlight and subtle-surface aliases with palette-based color mixes; define overlay shadows in the consuming style. Remove Playground-style compatibility aliases that override the shared palette. The old color variables are removed, and theme-specific component variables remain available.

See the [1.3.0 upgrade guide](https://github.com/youra-h/soxa-ui/blob/v1.3.0/docs/upgrade/1.3.0.md#after) for the Burg 0.5.0 migration.
