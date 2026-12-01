# @soxa-ui/solid

**The Solid adapter: Soxa UI components rendered on the headless models of the core.**

Part of [Soxa UI](https://github.com/youra-h/soxa-ui) — UI components with the logic written once: a
framework-agnostic core and thin adapters that render it in Vue, React, Angular, Svelte, Solid and
Web Components.

The adapter is wiring, not behavior: it connects a core model to Solid's signals and renders the
markup — BEM classes `so-*` and `data-*` state attributes. Props, events and slots come from the
component descriptor, so they match the other five adapters; only the spelling is Solid's: events
arrive as callback props (`element:ready` → `onElementReady`), and the default slot is `children`.

> **Status:** the Solid adapter is in progress — Button, Icon, Label, Frame, Popover (a non-modal
> panel with any content at its trigger), Tooltip (a hint shown on hover and on keyboard focus),
> Dialog (a modal window), Drawer (a panel that slides in at an edge and can be swiped away),
> Toasts (notifications shown from code with `useToasts()`),
> Menu (an action menu at a button or a context menu on right click — `openOn="contextmenu"` —
> with `<Menu.Item>`, `<Menu.CheckboxItem>`, `<Menu.RadioGroup>` with `<Menu.RadioItem>`,
> `<Menu.Submenu>`, `<Menu.PopoverItem>`, `<Menu.Group>` and `<Menu.Separator>` or `items`, where
> an item with nested `items` is a submenu), ProgressSpinner, ProgressLinear, Skeleton, the fields
> Input, NumberInput (a number in the locale's format with − and + step buttons; the form gets the
> number), Textarea (multi-line, growing with its text, with a character counter), CheckBox and
> Switch, Slider (a number or a range) and Rating, the form field `Field` (label, helper and error
> linked to the control inside it), the dates — DateInput (a date, or a date and time with
> `kind="datetime"`, typed in parts in the locale's format; the form gets the date as a string),
> Calendar (month grids of `Calendar.Item` days; a month heading opens the month and year picker)
> and DatePicker (a date field and a calendar in a panel: a single date or a range, with Cancel
> and OK buttons under `confirmable`), the collections ListBox, Tabs, Accordion, RadioGroup and Tags
> (`<ListBox.Item>`, `<Tabs.Item>` with `<Tabs.Content>`, `<Accordion.Item>`, `<RadioGroup.Item>`,
> `<Tags.Item>` or `items`; tags close, select by mode and either wrap or scroll), Select (a
> combobox: `<Select.Item>` and `<Select.Group>` or `items`, `editable` with search or filter,
> tags in the field in `multiple`), Pagination, Table (columns and rows as data — `columns`,
> `items` — with sorting, row selection, column resizing and reordering), the `Scroller` strip,
> the `Virtual` window for long lists (`<Virtual><ListBox items={…} /></Virtual>`, the same with
> `Select` and `Table`) and the
> `DragAndDrop` wrapper that lets users reorder the items of Tabs, ListBox and Accordion by
> dragging (`<DragAndDrop onMove={…}><ListBox items={…} /></DragAndDrop>`, `onMoveBefore` can
> cancel) are ported, the rest of the set is on its way. Icon renders the `tag` it is given: an
> element name, a Solid component, or `roleIcon(role)` — the icon of that role from the registered
> icon pack.
> Frame teleports its panel into `target` (`body` by default) on the client; with `contained` it
> stays in place. Dialog and Drawer are teleported the same way, with their backdrop next to the
> panel, and so is the region of Toasts; `ref` of Dialog and Drawer is the panel, of Toasts — the
> region. A change of `contained` or `target` moves the same nodes, and a field in the panel keeps
> what was typed. Popover, Tooltip and Menu keep the trigger in their root and anchor their panel,
> a Frame, to that root; your attributes and `ref` go to the root, not to the panel. The items of a
> menu stand in its panel, so they are drawn on the client, not on the server. Select anchors its
> list panel to its root the same way: the server renders a Select from `items` with the text of
> the selected option (with tags in `multiple`); options given as markup live in the panel and
> join the collection on the client. A field — and Select — gives its class and style to the root
> and every other attribute to its `<input>` (a textarea — to its `<textarea>`), except Slider and
> Rating: they keep every attribute on the root — a slider has a field per thumb, and the pointer
> never reaches the field. DateInput, Calendar and DatePicker keep every attribute on the root too:
> a date field has no `<input>` to type in, only its parts. The panel of DatePicker is teleported
> like the panel of Select, so the server renders the field and the calendar button, and the
> calendar appears on the client. An item of a collection, a menu item too, gives them to its row; a list
> box and tabs give them to the list itself, `[role=listbox]` or `[role=tablist]`; a table gives
> them to the `<table>` itself, and its class, style and `ref` to the scroll viewport around it;
> otherwise `ref` gets the root. `Label` names the control it wraps; `LocaleProvider` gives a
> subtree its language and library strings, such as the name of the clear button of `Input` or the
> arrows of `Pagination`. See
> [the adapter table](https://github.com/youra-h/soxa-ui#components).

## Install

```bash
npm install @soxa-ui/solid @soxa-ui/setup @soxa-ui/theme-oren @soxa-ui/icons-material
```

Install `@soxa-ui/setup` as a direct dependency for the `useIcons` and `useTheme` imports below.
Keep it on the same version as `@soxa-ui/solid`.

Solid `^1.9.13` is a peer dependency. The package ships its components as source with JSX under the
`solid` export condition, so your app's bundler compiles them with its Solid plugin (for Vite,
`vite-plugin-solid`). A theme and an icon pack are separate packages — pick the ones you want.

## Authoring external components

Use `@soxa-ui/solid/authoring` for externally defined descriptors.
`createSolidAdapterContext` and `useAdapter` create the binding, while `Root`, `createRootProps`
and `renderSlot` map the binding into Solid markup. Keep component behavior in the model,
descriptor and plugins rather than Solid effects.

## Usage

```tsx
import { Button } from '@soxa-ui/solid'

export function Toolbar() {
  return <Button text="Save" onActionPress={() => console.log('pressed')} />
}
```

The same component can be driven from code — pass a core instance as `ctrl`, and both sides see the
same state and events:

```tsx
import { TButton } from '@soxa-ui/core'
import { Button } from '@soxa-ui/solid'

const btn = new TButton({ text: 'Save' })

export function Toolbar() {
  return <Button ctrl={btn} onActionPress={() => (btn.disabled = true)} />
}
```

An icon from the registered pack — the root of `Icon` is an `<svg>` of that role:

```tsx
import { Icon, roleIcon } from '@soxa-ui/solid'

export function CloseIcon() {
  return <Icon tag={roleIcon('close')} aria_label="Close" />
}
```

A collection takes its items as markup parts or as data (`items`). Tabs keep their panels in the
`content` slot, next to the list of tabs rather than inside it:

```tsx
import { Tabs } from '@soxa-ui/solid'

export function Settings() {
  return (
    <Tabs
      aria_label="Settings"
      content={
        <>
          <Tabs.Content value="general">General settings</Tabs.Content>
          <Tabs.Content value="privacy">Privacy settings</Tabs.Content>
        </>
      }
    >
      <Tabs.Item value="general" text="General" active />
      <Tabs.Item value="privacy" text="Privacy" />
    </Tabs>
  )
}
```

Items given as data are drawn by the owner, and their slots are the owner's `item-<slot>` props,
with the item in the scope: `item={(scope) => <b>{scope.item.text}</b>}`. Read the scope in the
markup, as you read Solid props, rather than destructuring it: the markup follows the scope in
place, while a destructured scope redraws the whole slot on every change — on every selection — and
a button or field in the slot loses its focus. An item whose slot drew nothing draws its own content
instead — its text, check mark or close icon.

A popover opens a panel with any content at its trigger. The trigger is your own element in the
`trigger` slot; the link to the panel comes in the slot scope — `triggerAria` (`aria-haspopup`,
`aria-expanded`, `aria-controls`) and `triggerDataset` (`data-selected` of an open trigger):

```tsx
import { Button, Popover } from '@soxa-ui/solid'

export function Filters() {
  return (
    <Popover
      aria_label="Filters"
      trigger={(scope) => (
        <Button text="Filters" {...scope.triggerAria} {...scope.triggerDataset} />
      )}
    >
      Any content: text, fields, buttons
    </Popover>
  )
}
```

Here too the scope is read in the markup: the link changes on every opening, and a spread of
`scope.triggerAria` updates the same trigger in place, while a destructured scope would draw a new
trigger each time, and the focus on the old one would be lost. `Tooltip` takes its trigger the same
way, with `triggerAria` in the scope.

A menu takes its trigger the same way. Choosing an action closes the menu and calls `onChoose`; a
checkbox item and a radio item are checked in place, and the menu stays open:

```tsx
import { Button, Menu } from '@soxa-ui/solid'

export function Actions() {
  return (
    <Menu
      trigger={(scope) => (
        <Button text="Actions" {...scope.triggerAria} {...scope.triggerDataset} />
      )}
      onChoose={(item) => console.log(item.value)}
    >
      <Menu.Item value="edit" text="Edit" />
      <Menu.Submenu value="share" text="Share">
        <Menu.Item value="link" text="Copy link" />
        <Menu.Item value="mail" text="Email" />
      </Menu.Submenu>
      <Menu.Separator />
      <Menu.Item value="remove" text="Delete" />
    </Menu>
  )
}
```

Toasts are shown from code. The manager wraps the application, and any component under it takes
the API in its body, like `useContext` — a component in a dialog under the manager too; your own
content of a toast is a Solid component with a `toast` prop:

```tsx
import { Button, Toasts, useToasts, type TToastRender } from '@soxa-ui/solid'

const Undo: TToastRender = (props) => <Button text="Undo" onClick={() => props.toast.close()} />

function Page() {
  const { show } = useToasts()

  return <Button text="Delete" onClick={() => show({ text: 'Deleted', render: Undo })} />
}

export function App() {
  return (
    <Toasts>
      <Page />
    </Toasts>
  )
}
```

The application plugs in a theme and an icon pack once, in its entry point:

```ts
import { useIcons, useTheme } from '@soxa-ui/setup'
import * as material from '@soxa-ui/icons-material'
import oren from '@soxa-ui/theme-oren/setup'

import '@soxa-ui/theme-oren'

useIcons(material)
useTheme(oren)
```

`@soxa-ui/theme-oren` is the stylesheet of every component. To take only the components your
pages use, import their stylesheets instead — `@soxa-ui/theme-oren/button.css`,
`@soxa-ui/theme-oren/select.css`, one per component, each with the shared part of the theme
(the theme's README, [Only the components you use](https://github.com/youra-h/soxa-ui/tree/main/packages/themes/oren#only-the-components-you-use)).

## Server rendering

Server rendering and hydration — SolidStart, or Vite SSR with `vite-plugin-solid({ ssr: true })` —
need nothing extra: the Solid plugin finds the package by its `solid` export condition and compiles
its components together with your app, for the server and for the browser. A bundler without the
Solid plugin gets the `default` export instead — a build for the browser, which does not render on
the server.

## Documentation

- [Soxa UI README](https://github.com/youra-h/soxa-ui#readme) — the component set and what each
  adapter implements so far.
- [Architecture overview](https://github.com/youra-h/soxa-ui/blob/main/docs/architecture.md) —
  layers, descriptors, plugins, collections, adapters.

## Public API

The package entry exports application components, their consumer types, the locale provider,
and the supported icon and toast helpers. Component props, slots, events, refs and core models
passed through `ctrl` remain the supported ways to customize the UI. Models come from
`@soxa-ui/core`; theme, icon and external-plugin registration comes from `@soxa-ui/setup`.

Assembly functions, adapter profiles, bindings, generated metadata and rendering templates
are private implementation details. They are no longer exported from the package entry, and
there is no public `/internal` entry. Code that imported them must use the component contract
instead. Building a new adapter component from Soxa's assembly helpers is not a supported
public SDK.

## License

[MIT](https://github.com/youra-h/soxa-ui/blob/main/LICENSE)

## Breadcrumbs

Breadcrumbs provides an ordered navigation trail with native links, localized accessible names
and an overflow menu. See the [API and examples](../../../docs/api/breadcrumbs.md).

## Badge

Badge is a noninteractive inline label, capped numeric counter or dot. Set its text with
`value`; its only slot is `anchor`. There is no default/content slot. A numeric value above
`max` (99 by default) displays `max+` without changing the stored value. Zero is visible,
strings are unchanged and nonfinite numbers are empty. A negative or nonfinite limit uses 99.
`dot` hides only the displayed value. Size, variant and view come from the theme; oren supports
`filled` (the default) and `outlined`.

```tsx
<Badge value="New" />
<Badge value={120} aria_label="120 unread" />
<Badge dot aria_label="Online" />
<Badge value={3} aria_label="3 unread" anchor={<Button>Inbox</Button>} />
```

The wrapper stays neutral. An indicator with `aria_label` or `aria_labelledBy` is an image
with that accessible name; an unnamed label is ordinary text, and an unnamed dot is decorative.
The anchor keeps its own accessible name, clicks and focus. Badge adds no live region.
The application translates the accessible name. Placement above the anchor's logical end is CSS
and follows RTL. Import `@soxa-ui/theme-oren/badge.css` for the standalone stylesheet.

## AlertDialog

Use AlertDialog for a modal confirmation with localized Cancel and Confirm actions.
The action/cancel content slots change labels; the footer slot replaces the entire row,
including with zero actions. The application performs the operation after the confirm event.
See the [AlertDialog contract and adapter examples](../../../docs/components/alert-dialog.md).
