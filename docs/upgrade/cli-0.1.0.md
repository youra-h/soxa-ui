# Soxa CLI 0.1.0

## Who is affected

Developers who want editable Soxa UI templates in a project that already
declares a Soxa adapter.

## Before

Import the component from the adapter or create an application wrapper by hand.

## After

Run `npx @soxa-ui/cli@0.1.0 list` to see the catalog, then run
`npx @soxa-ui/cli@0.1.0 add button` or select another component.
Add a `soxa.json` to configure the
destination and naming. The [package README](../../packages/cli/README.md)
describes the configuration.

## Verification

Import a generated component from your project and build the application.
Edit the generated file, then run the same command again and check that it
keeps your local file.
