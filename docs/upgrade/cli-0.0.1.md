# Soxa CLI 0.0.1

## Who is affected

Developers who want editable Soxa UI templates in a project using a
`^1.2.0` Soxa adapter.

## Before

Import the component from the adapter or create an application wrapper by hand.

## After

Run `npx @soxa-ui/cli@0.0.1 list` to see the catalog, then run
`npx @soxa-ui/cli@0.0.1 add button` or select another component.
Add a `soxa.json` to configure the destination and naming. The generated view
uses the app theme's defaults for `variant` and `view`. The
[package README](https://www.npmjs.com/package/@soxa-ui/cli) describes the configuration and exports.

## Verification

Import a generated component from your project and build the application.
Edit the generated file, then run the same command again and check that it
keeps your local file.
