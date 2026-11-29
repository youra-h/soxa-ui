# Upgrading Burg to 0.2.2

## Who is affected

Applications that use Sidebar with Burg applied to the document root.

## Before

Sidebar changed width immediately when collapsed or expanded with the Burg theme
set on the `<html>` element, even when motion was enabled.

## After

Update to `@soxa-ui/theme-burg@0.2.2` and keep your existing Sidebar markup and
theme setup. Sidebar transitions take 180 ms when motion is enabled.

## Verification

1. With Burg on the document root, collapse and expand Sidebar in both `icon`
   and `offcanvas` modes.
2. Enable reduced motion and verify that the panel changes size immediately.
