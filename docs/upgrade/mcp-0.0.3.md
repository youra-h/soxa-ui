# Upgrading the Soxa UI MCP to 0.0.3

## Who is affected

MCP clients and documentation builds that need the Soxa UI `1.0.0` API.
This release adds generated records for all six adapters, upgrade guidance,
and a Vue FileUpload example. The catalog also serves `0.3.0`, `0.4.1`,
`0.4.2`, and `0.6.0`.

## Before

`@soxa-ui/mcp@0.0.2` serves documentation through Soxa UI `0.6.0`.

## After

When `@soxa-ui/mcp@0.0.3` is available in npm, update the package pin in your
client configuration and restart the MCP server.

```json
{
  "command": "npx",
  "args": ["-y", "@soxa-ui/mcp@0.0.3"]
}
```

For static documentation builds, install `@soxa-ui/mcp@0.0.3` and resolve
`@soxa-ui/mcp/corpora/1.0.0/index.json`. Use `1.0.0` as the library version
in requests for the new corpus.

## Verification

1. Run `list_versions` and confirm that it offers `1.0.0`.
2. Call `get_component` with version `1.0.0`, audience `consumer`, your adapter,
   and component `file-upload`. Check that the API reports the native file
   options and the `change:files` event.
3. With the Vue adapter selected, retrieve `vue-file-upload` and its
   `file-upload` example. Choose a text file, submit the form to read its name,
   then remove it using the keyboard.
