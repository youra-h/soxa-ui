# Upgrading Tree themes

## Who is affected

Applications that use Tree with Oren, Burg, or a custom theme based on the shared theme CSS.

## Before

The disclosure target was wider than it was tall. The guide used half the indentation as its offset, which could put it off-center in either text direction.

## After

Update to base 0.7.1, Oren 0.7.2, or Burg 0.2.3, depending on which theme you install. Keep your existing Tree markup. The disclosure target is square and scales with the row font. Browsers that support scoped CSS anchors center each guide below its disclosure icon.

## Verification

1. Click near each corner of the disclosure target to expand and collapse a branch.
2. Enable guides and check the alignment below the disclosure icon in LTR and RTL.
