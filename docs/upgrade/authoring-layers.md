# Component authoring layers

## Who is affected

Authors reusing Button, Input, Textarea, CheckBox, Switch, ToggleButton, Badge,
Icon, Tabs, ListBox, Menu, Tags, RadioGroup, Select, Table, Frame, Popover,
Tooltip, Dialog, Drawer, Accordion, Breadcrumbs, Calendar, Pagination, ToggleGroup,
Stepper, Toasts, Tree, AlertDialog, DatePicker, Guide,
Field, Label, DateInput, NumberInput, Slider, Rating, FileUpload, ProgressLinear,
ProgressSpinner, Skeleton, Separator,
Alert, Avatar, AvatarGroup, CodeBlock,
Scroller, Sidebar, SidebarItem, Splitter, SplitterPanel, SplitterHandle and Virtual
can use the `/authoring` entry of their adapter. Ready components keep their
existing usage.

## Before

Adapter primitives were public, but component setup and presentation layers were
not consistently available from the authoring entry.

## After

Vue exports base contracts, setup objects, `useSetup*` functions and `*Template`
components; spread a template into an own definition with a replacement setup
to reuse the Soxa markup.
React and Solid export setup functions, render functions and binding types.
Web Components exports setup functions and templates for `ElementBase`.
Svelte exports setup functions and presentation components accepting `binding`
and `props`. They do not assemble another model. Angular exports generated
surfaces, setup functions and literal HTML constants for the author's
`@Component({ template })`. Import the directives used by that template and keep
its root spec and collection elevator provider, as in the original component.
The generator derives the constants from the existing HTML files; there is no
second handwritten template.

Angular and Web Components provide `alertDialogRootSpec`,
`datePickerRootSpec` and `guideRootSpec` so authored overlays can keep the
ready component host, teleport and companion configuration. Angular authors
can import `BackdropDirective` from the same authoring entry.

For Angular `Breadcrumbs.Item` and `Pagination`, spread
`breadcrumbsItemTemplateImports` or `paginationTemplateImports` into the
component `imports` alongside the public directives used by the template.
These arrays supply the internal children through Angular compiler bridges.
The authored `Toasts` and `Tree` templates use `toastsTemplateImports` and
`treeTemplateImports` in the same way. Copy the ready component root spec and
template members when composing these Angular surfaces. Longer templates such
as `Stepper` also use class members to relay navigation and item scope.
When reusing `paginationTemplate`, bind `requestPaginationPage` and
`submitPaginationPage` from `@soxa-ui/plugins` as readonly members of the
component class, as in the ready component.

Angular `Virtual` uses `TVirtualSurface` and `setupVirtual` in a directive with
`provideElevator()`. Its empty template represents the rootless directive.
Across adapters, the setup supplies the viewport to the projected children.

Import authoring layers from `@soxa-ui/<adapter>/authoring`.

Each collection owner setup accepts a final
`ICollectionAdapterSetupOptions` argument. Supply
`extensions: [collectionAdapterExtension(MyExtension, myOptions)]` (or
`collectionAdapterExtension(MyExtension)` when the extension needs no extra
options beyond `elevator`), where `collectionAdapterExtension` is imported from
`@soxa-ui/setup`. It checks the
constructor's options and supplies the adapter's elevator. The shared installer
runs after the normal collection and drag-and-drop extensions and before the
facade attaches. Extensions are built per context, in the order supplied.
Ready collection components use the same setup and omit the optional argument.

Collection engine extensions continue to use `engine.use`, `engine:create`,
`useExtensions` or `defineTheme`; these are distinct from adapter context wiring.

Declaration emission may reorder existing unions and intersections when more
component symbols become reachable through authoring. Reviewed declaration
deltas preserve their constituents, property types and event signatures. The
Pagination delta also retains its separately reviewed optional page-picker API.

## Verification

Adapter authoring tests cover custom markup, a custom setup, live input changes
and collection interaction. Public API guards compare source, declarations and
runtime exports. SOXA-PRO's `check:authoring` installs local npm archives in
isolated consumers and checks all six adapters, including Angular AOT against
the installed literal template declarations.
