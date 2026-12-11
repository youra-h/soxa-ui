# Upgrading Burg to 0.5.1

## Who is affected

Applications using Drawer with the Burg theme.

## Before

Drawer faded as it slid out. Both transitions took 120 ms and moved fastest at the start, which made the panel appear to disappear abruptly.

## After

Update the theme and keep your existing Drawer markup and theme configuration.

```sh
npm install @soxa-ui/theme-burg@0.5.1
```

With motion enabled, Drawer stays opaque as it slides away. The panel and backdrop both finish after 250 ms. With reduced motion, the panel fades in place.

## Verification

1. Open a Drawer in Burg, then close it with the close button. Check that the panel slides away and the backdrop fades over the same interval.
2. Repeat in `burg-dark` and with reduced motion enabled. With reduced motion, the panel should fade without moving.
