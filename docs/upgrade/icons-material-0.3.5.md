# Upgrading Soxa UI themes and icon packs

## Who is affected

Applications that use a horizontal Stepper with Oren or Burg, custom themes
that import the shared theme base, and applications that use the Material or
Lucide icon pack.

## Before

With the previous themes, a step description or a wrapped label could move the
indicator and connector below the other steps. Narrow columns could split labels
inside words. The previous Material and Lucide packs did not export the optional
`mail` and `thumbsUp` glyphs.

## After

Update the theme you use to `@soxa-ui/theme-oren@0.7.0` or
`@soxa-ui/theme-burg@0.2.0`. If you maintain a theme that imports
`@soxa-ui/theme-base` directly, update it to `0.7.0` and rebuild your CSS.

Existing Stepper markup picks up the layout change. Default connectors and
indicators line up with the first line of each label. Labels wrap at word
boundaries and show an ellipsis for a word that exceeds the available width.
The full text remains in the accessible name of an interactive step.

Update the icon pack you use to `0.3.5` to import the two new glyphs. For example:

```ts
import { mail, thumbsUp } from '@soxa-ui/icons-lucide'
```

The same named imports are available from `@soxa-ui/icons-material`.

## Verification

1. Open a horizontal Stepper with a description on just one step. Narrow the
   container in both LTR and RTL. Check that the indicators and connectors
   remain on one line and that an overlong word ends with an ellipsis.
2. Inspect the accessible name of an interactive step whose label was clipped.
   It should contain the full title.
3. Render `mail` and `thumbsUp` from the updated icon pack in your application.
