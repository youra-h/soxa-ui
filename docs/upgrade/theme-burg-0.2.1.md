# Upgrading Burg to 0.2.1 and Oren to 0.7.1

## Who is affected

Applications that render Tabs with Burg or Oren.

## Before

The selected tab in Burg could gain a background tint when pressed. The line
indicator and contained card changed position immediately when selection moved.
In Oren, the scrolling tab bar clipped one pixel of the horizontal line indicator.

## After

Update the theme you use to `@soxa-ui/theme-burg@0.2.1` or
`@soxa-ui/theme-oren@0.7.1`. Keep your existing Tabs markup and theme setup.

In Burg, the underline in `line` and the selected card in `contained` move
between active tabs when motion is enabled. Pressing a selected tab preserves
its background. In Oren, the full horizontal indicator covers the divider.

## Verification

1. In Burg, switch tabs in `line` and `contained` using the pointer and keyboard.
   Repeat with reduced motion enabled and check that selection moves immediately.
2. Press an already selected tab in Burg and check that its background stays the same.
3. In Oren, check that the horizontal line indicator remains fully visible where
   it overlaps the divider, including in a narrow, scrollable tab bar.
