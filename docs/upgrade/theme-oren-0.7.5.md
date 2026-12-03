# Upgrading Oren to 0.7.5 and Burg to 0.2.7

## Who is affected

Applications that use Splitter with the Oren or Burg theme.

## Before

The Splitter handle highlighted after 100 ms of hover.

## After

Update to Oren 0.7.5 or Burg 0.2.7. Keep your existing Splitter markup and theme imports. The handle highlights after 200 ms of hover by default and highlights immediately when a drag starts. Set `--so-splitter-hover-delay` on a Splitter or an ancestor to customize the delay.

## Verification

1. Move the pointer across the handle in less than 200 ms and check that the highlight stays off.
2. Rest the pointer on the handle and check that it highlights after 200 ms.
3. Press the handle before the delay ends and check that the highlight appears immediately.
