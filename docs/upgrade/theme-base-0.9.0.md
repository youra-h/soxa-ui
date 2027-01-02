# Upgrade Theme Base and Oren to 0.9.0 and Burg to 0.6.0

## Who is affected

Applications using Oren 0.8.7, Burg 0.5.6 or Theme Base 0.8.6 should review
their CSS imports, browser targets and theme overrides. The component adapters
do not need a version change for this release.

Both visual themes require native CSS `@scope`. Use Chrome or Edge 118+,
Firefox 146+ or Safari 17.4+. Safari 26.0–26.3 has a regression for inputs
and textareas. Upgrade those versions to 26.4 or later. Before Safari 27,
test slotted content when the scope root is outside the shadow host.
Browsers without scope support skip component appearance rules.

## Before

Some applications reserved a top-level layer for Burg or wrapped Base to
fit the old cascade. Remove those declarations and any local transforms
that extract Burg rules or add scope boundaries to the published CSS.

```css
@layer theme, base, so, components, utilities;
@import '@soxa-ui/theme-base' layer(base);
```

## After

Install only the packages you use. Each visual theme includes Base.

```sh
npm install @soxa-ui/theme-oren@0.9.0 @soxa-ui/theme-burg@0.6.0
```

```ts
import '@soxa-ui/theme-oren'
import '@soxa-ui/theme-burg'
```

You can omit either import or load matching component entries such as
`@soxa-ui/theme-burg/button.css`. Keep your existing setup imports.
When authoring a theme, import `@soxa-ui/theme-base@0.9.0` by its package
name in CSS without a layer wrapper.

Base declares `base.so.*` for structure and `components.so.*` for appearance.
Move overrides targeting `so.*` or `so.burg` into application styles.
Normal utilities and unlayered CSS override theme rules. Put Tailwind
Preflight in a separate `reset` layer before `base`.

Oren defaults to the document root without a theme attribute. Use `oren`,
`oren-dark`, `burg` or `burg-dark` on explicit boundaries. Apply local token
overrides on or inside the relevant boundary. For Dialog and Drawer, place
the teleport target inside the desired theme so the backdrop inherits it too.

## Verification

- Load the two themes in both orders. Check that a nested button matches
  the same button with its theme loaded alone.
- Switch light and dark schemes with a Select open. Check its panel,
  text contrast, keyboard focus and the Dialog backdrop.
- Compare full and per-component imports. Confirm a utility overrides
  the button radius and ordinary page elements retain their own styles.
