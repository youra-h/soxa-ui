# Upgrading Oren and Burg

## Who is affected

Applications that use ListBox with Oren or Burg, or Accordion with Burg.

## Before

ListBox could show the component border and a separate focus ring. In Burg, Accordion headers were rounded, changed background on interaction, and had gaps between sections.

## After

Update to Oren 0.7.4 or Burg 0.2.5. Keep your existing markup and theme imports. ListBox shows one rounded keyboard focus ring. In Burg, Accordion uses square headers and keeps its dividers between adjacent sections. Its headers retain their background on hover and press.

## Verification

1. Tab to ListBox and check that one rounded ring appears. Use the arrow keys to move through options.
2. In Burg, click an Accordion header and tab to another one. Check that the dividers remain visible and keyboard focus appears inside the header.
