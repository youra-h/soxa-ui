# Upgrading Burg to 0.2.6

## Who is affected

Applications that use Accordion with the Burg theme.

## Before

All Accordion views showed dividers between sections and used the same square header styling. Panels opened and closed without a transition.

## After

Update to Burg 0.2.6 and keep your existing Accordion markup. An unset `view` uses the `none` appearance, with dividers and transparent headers. Use `filled`, `outlined`, or `plain` for their respective button treatments and sections without dividers. Opening and closing use a 300 ms transition when motion is enabled. Keyboard focus is shown by the outline around the header.

## Verification

1. Switch between `none`, `filled`, `outlined`, and `plain` and check the header style and dividers.
2. Open and close a section with motion enabled, then repeat with reduced motion.
3. Tab to a header and check that its focus outline is visible.
