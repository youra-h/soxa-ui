# Soxa UI documentation

## Using Soxa UI

- [Website](https://soxa-ui.com/) and [package setup](../README.md)
- [Upgrade guides by version and package](upgrade/README.md), including the [npm scope migration](migration-to-soxa.md)
- [Server rendering and hydration of collections](ssr-collections.md)
- [Custom components with adapter authoring APIs](upgrade/authoring-layers.md)

### Component guides

| Topic                 | Components                                                                                                                                                        |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Content               | [Alert](api/alert.md), [Avatar](api/avatar.md), [CodeBlock](api/code-block.md), [Separator](api/separator.md)                                                     |
| Forms and selection   | [FileUpload](components/file-upload.md), [PinInput](components/pin-input.md), [ToggleButton and ToggleGroup](toggle-buttons.md)                                   |
| Navigation and layout | [Breadcrumbs](api/breadcrumbs.md), [Guide](components/guide.md), [Splitter](components/splitter.md), [Stepper](components/stepper.md), [Tree](components/tree.md) |
| Overlays              | [Dialog](components/dialog.md), [AlertDialog](components/alert-dialog.md)                                                                                         |

## Working on the library

- [Contributor guide](contributing/README.md) and [Button walkthrough](contributing/button-walkthrough.md)
- [Adapter architecture](architecture.md) and [project rules by area](../AGENTS.md)
- [API metadata and generation](api/README.md)
- [Builds, package checks and releases](agents/build.md)

## Implementation notes

- [Angular attribute spread](angular-attributes-spread.md)
- [Angular attribute handling with animations](angular-provide-attrs.md)
- [Input cancellation and form resets](input-form-reset.md)
- [Prepared collection lifecycle](agents/prepared-assembly.md)

The [December adapter review](https://github.com/youra-h/soxa-ui/blob/c3ae360147227cfc6b8faadf654e8d3490d5ec76/docs/adapter-refactoring-results.md)
records the original plan, tested scenarios and gaps in coverage. See the
[adapter lifecycle guide](upgrade/adapter-lifecycle.md) for upgrade instructions.
