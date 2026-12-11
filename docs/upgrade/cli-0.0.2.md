# Soxa CLI 0.0.2

## Who is affected

Projects upgrading to CLI 0.0.2, especially those still using a Soxa UI 1.2 adapter.

## Before

CLI 0.0.1 supports adapters in the `^1.2.0` range.

## After

Upgrade your Soxa UI adapter to a version in the `^1.3.0` range before moving to CLI 0.0.2.
Update any directly installed Soxa UI component packages to the same version as the adapter.
Projects on Soxa UI 1.2 can continue to use `npx @soxa-ui/cli@0.0.1`.

Generate an editable PinInput with `npx @soxa-ui/cli@0.0.2 add pin-input`.
Already generated source files stay in your project and can be edited directly.

## Verification

Run `npx @soxa-ui/cli@0.0.2 list` in your project and check that it lists `pin-input`.
Generate the component, import it into your project, and build the application.
Run the same add command again to verify that it preserves the generated file.
