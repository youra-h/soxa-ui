# Upgrading Burg to 0.6.1

## Who is affected

Applications using Drawer, Dialog, AlertDialog, Popover or DatePicker with the full Burg stylesheet or individual component stylesheets.

## Before

The compiled transition shorthand reset discrete transitions. Panels and backdrops could disappear immediately when closed.

## After

```sh
npm install @soxa-ui/theme-burg@0.6.1
```

Keep your existing markup, theme imports and motion settings. Burg keeps the panel visible until its exit transition finishes. Theme Base and Oren stay at 0.9.0.

## Verification

1. Close Drawer in both `burg` and `burg-dark`. The panel should slide away while its backdrop fades over 250 ms.
2. Enable reduced motion. Drawer should fade in place.
3. Close Dialog, AlertDialog, Popover and DatePicker. Check that each panel fades before it disappears.
