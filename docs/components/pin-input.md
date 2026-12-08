# PinInput

PinInput edits a fixed-length PIN or verification code in separate native inputs.
Vue, React, Solid and Svelte export `PinInput`. Angular exports
`TPinInputComponent` (`div[so-pin-input]`). Web Components exports
`TPinInputElement`; importing `@soxa-ui/webc/pin-input` registers
`<div is="so-pin-input">`.

```vue
<PinInput :length="6" characters="numeric" otp aria_label="Verification code" />
<PinInput :length="4" masked aria_label="PIN" />
<PinInput mask="AA-9999" aria_label="Access code" />
```

| Property                           | Default         | Meaning                                                                                                                            |
| ---------------------------------- | --------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `length`                           | `6`             | Positive integer cell count when no mask is supplied                                                                               |
| `characters`                       | `numeric`       | `numeric` (0–9), `alphabetic` (A–Z/a–z), or `alphanumeric`                                                                         |
| `value`                            | Empty positions | Array of single-character strings; an empty string preserves an unfilled position                                                  |
| `mask`                             | Empty           | Positional format: `9` is a digit, `A` a letter, `*` either. Other characters are separators; backslash escapes the next character |
| `masked`                           | `false`         | Native password presentation                                                                                                       |
| `otp`                              | `false`         | Requests browser `one-time-code` autocomplete                                                                                      |
| `placeholder`                      | Empty           | Placeholder for each position                                                                                                      |
| `name`, `form`                     | Empty           | Single submitted string and optional external form ID                                                                              |
| `required`, `readonly`, `disabled` | `false`         | Native input constraints                                                                                                           |
| `size`, `variant`                  | Inherited       | Existing Soxa control styling                                                                                                      |

A mask determines the editable positions instead of `length` and `characters`.
Separators are presentation only. For example, `['A', 'B', '0', '1', '2', '3']`
displays as `AB-0123` and submits `AB0123`. Deleting the second position
preserves the other positions: `['A', '', '0', '1', '2', '3']`.

The normal value model and change event follow each adapter's generated contract.
The `complete` event carries the positional value after a user edit fills all
positions; writing a value programmatically does not submit a form or emit completion.
Completion is not server verification. Set validation errors through `Field` or
the controller's `invalid`, as for other Soxa fields.

Typing advances to the next position. Focus selects the current character.
Left/Right and Home/End move between positions. Delete clears the current position;
Backspace clears it or clears the previous position when the current one is empty.
Readonly fields retain this navigation while refusing edits.
Tab uses the native input order. Paste distributes accepted characters from the
current position and ignores excess characters. Form reset restores the mounted
initial value. Code order remains left-to-right inside RTL pages.

Give the group an accessible name with Label/Field or `aria_label`.
Each cell exposes its numeric position within the named group.
OTP autocomplete availability depends on the browser and operating system.

CSS roots and parts: `.so-pin-input`, `.so-pin-input__cell`,
`.so-pin-input__separator`. The root exposes `data-complete` and inherited
disabled, readonly, required and invalid states.

- `--so-pin-input-gap`: spacing between cells and separators; default `0.5rem`.
- `--so-pin-input-cell-width`: cell width; default follows the Input height scale.

Both Oren and Burg style the cells.

The Playground PinInput page exposes the live component in all six adapters.

## Value and events

`TPinInputValue` is a readonly array of characters, not a number, so leading zeroes
survive. Missing positions and invalid entries read as empty strings; excess
positions are not exposed. Changing constraints recalculates the effective value.
Original supplied positions may reappear when constraints are restored; assign a
new value or call `clear()` to discard them. A literal-only mask has no editable
positions and is never complete.

| Adapter                | Value input                 | Value update                                         | Completion                           |
| ---------------------- | --------------------------- | ---------------------------------------------------- | ------------------------------------ |
| Vue                    | `:value` or `v-model:value` | `@update:value` (array), `@change:value` (payload)   | `@complete`                          |
| React / Solid / Svelte | `value`                     | `onChangeValue` (payload)                            | `onComplete`                         |
| Angular                | `[value]` or `[(value)]`    | `(valueChange)` (array), `(soChangeValue)` (payload) | `(soComplete)`                       |
| Web Components         | `element.value`             | `so:change:value` (`CustomEvent.detail`)             | `so:complete` (`CustomEvent.detail`) |

A change payload is `{ oldValue, newValue }`. Own properties emit `change:length`,
`change:characters`, `change:mask`, `change:masked`, `change:otp`,
`change:placeholder` and `change:form` with that payload.
`complete` carries the effective array itself. It fires at most once per changed
user edit that fills every position, including replacement within an already
complete code. Value assignment and form reset do not emit completion.

The controller's inherited `change:value:before` event can amend or cancel a
value assignment. Subscribe through `ctrl.events`; this is not an adapter output.
The full inherited prop/event list and adapter spellings are generated in
[the API contract](../api/generated/contract.json), entry `contracts["pin-input"]`.

## Controller API

Import `TPinInput`, `IPinInput`, `IPinInputProps`, `TPinInputEvents`,
`TPinInputValue`, `TPinInputCharacters`, `IPinInputPart`, `IPinInputVariants`
and `TPinInputVariant` from `@soxa-ui/core`. Pass an external controller through
`ctrl`, without a framework reactive proxy. In addition to the writable properties
above, the controller exposes:

| Member                       | Contract                                                                                                                                                              |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `parts`                      | Readonly ordered `IPinInputPart[]`. Cells have a zero-based `index`, empty `literal` and their own `characters` policy; separators have `index: -1` and literal text. |
| `complete`                   | Readonly boolean: at least one editable position exists and all positions are filled.                                                                                 |
| `text`                       | Readonly joined effective value, excluding separators and empty positions.                                                                                            |
| `write(index, text): number` | Distributes accepted characters from a cell; returns the next focus index, clamped to the last cell. Respects disabled/readonly. May emit `complete`.                 |
| `erase(index): void`         | Clears one position without shifting others. Ignores invalid indexes and respects disabled/readonly.                                                                  |
| `clear(): void`              | Programmatically clears all positions, including when disabled/readonly. Does not emit `complete`.                                                                    |
| `invalid`                    | Inherited validation state, set through the controller or `Field`; not a component prop.                                                                              |

Inherited inputs include `ctrl`, `rendered`, `visible`, `tag`, `direction`, `size`,
`variant`, `disabled`, `focused`, `name`, `readonly` and `required`. Built-in
plugins expose `id`, `aria_label`, `aria_labelledBy` and `aria_describedBy`.
Extension inputs include `pluginProps`; `embedded` identifies a place inside
another component's template. PinInput declares no slots. Standard lifecycle,
visibility, focus, bundle/plugin and action events remain available.

`variant` comes from the active theme's `IPinInputVariants` augmentation and
`pin-input` catalog. The library itself does not declare color names.

## Authoring

Import reusable layers from `@soxa-ui/<adapter>/authoring`. They use the same
setup and presentation as the ready component. Presentation does not assemble
another controller.

| Adapter        | Contract                                                          | Setup                                       | Presentation                                  |
| -------------- | ----------------------------------------------------------------- | ------------------------------------------- | --------------------------------------------- |
| Vue            | `BasePinInput`, `propsPinInput`, `emitsPinInput`, `PinInputProps` | `SetupPinInput`, `useSetupPinInput`         | `PinInputTemplate`                            |
| React          | `PinInputProps`, `TPinInputBinding`                               | `useSetupPinInput`                          | `renderPinInput(binding)`                     |
| Solid          | `PinInputProps`, `TPinInputBinding`                               | `setupPinInput`                             | `renderPinInput(binding)`                     |
| Svelte         | `PinInputProps`, `TPinInputBinding`                               | `setupPinInput(getProps, mountId, receive)` | `PinInputTemplate` with `binding` and `props` |
| Angular        | `TPinInputSurface<IPinInput>`                                     | `setupPinInput`                             | `pinInputTemplate`                            |
| Web Components | `PinInputDescriptor` from `@soxa-ui/setup`                        | `setupPinInput`                             | `pinInputTemplate`                            |

React can compose setup and presentation in an authored component. Solid uses
the same composition with `setupPinInput`:

```tsx
import { useSetupPinInput, renderPinInput, type PinInputProps } from '@soxa-ui/react/authoring'

export function VerificationCode(props: PinInputProps) {
  const binding = useSetupPinInput(props)
  return renderPinInput(binding)
}
```

In Vue, extend `SetupPinInput` with an own template, or reuse the ready markup
with a replacement setup:

```ts
import { PinInputTemplate, useSetupPinInput } from '@soxa-ui/vue/authoring'

export const VerificationCode = { ...PinInputTemplate, setup: useSetupPinInput }
```

In Svelte, call setup once and pass its binding to the template:

```svelte
<script lang="ts">
  import { PinInputTemplate, setupPinInput, type PinInputProps } from '@soxa-ui/svelte/authoring'

  let { ref = $bindable(), ...props }: PinInputProps = $props()
  const mountId = $props.id()
  const binding = setupPinInput(() => props, mountId, (node) => (ref = node))
</script>

<PinInputTemplate {binding} {props} />
```

Angular uses a surface with inherited inputs/outputs and a literal template.
Preserve the root specification and the elevator provider:

```ts
import { ChangeDetectionStrategy, Component } from '@angular/core'
import type { IPinInput } from '@soxa-ui/core'
import { AttributesDirective } from '@soxa-ui/angular'
import {
  FieldTextDirective,
  TPinInputSurface,
  setupPinInput,
  pinInputTemplate,
  provideElevator,
} from '@soxa-ui/angular/authoring'

@Component({
  selector: 'div[verification-code]',
  imports: [AttributesDirective, FieldTextDirective],
  providers: [provideElevator()],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: pinInputTemplate,
})
export class VerificationCode extends TPinInputSurface<IPinInput> {
  constructor() {
    super(setupPinInput, { strategy: 'host', sets: ['attrs', 'aria', 'dataset'] })
  }
}
```

Web Components uses `ElementBase` with the same root specification:

```ts
import { PinInputDescriptor } from '@soxa-ui/setup'
import {
  ElementBase,
  defineElement,
  setupPinInput,
  pinInputTemplate,
} from '@soxa-ui/webc/authoring'

const VerificationCode = ElementBase(HTMLDivElement, {
  descriptor: PinInputDescriptor,
  setup: setupPinInput,
  template: pinInputTemplate,
  root: { strategy: 'host', sets: ['attrs', 'aria', 'dataset'] },
})
defineElement('verification-code', VerificationCode, 'div')
```

When replacing markup, keep the binding's root attachment, `attrs`, `aria`,
`dataset` and forwarded attributes. Render `state.pin_fields` in order with
stable positions: a negative `index` is a separator; other entries are native
`input.so-pin-input__cell` elements. Apply each field's `attrs`, `value`,
`disabled`, `readonly` and `required`. Keep cell nodes stable while editing,
and use the adapter's native input value synchronization helper as in the
original template. The interaction plugin finds cells by that class and handles
input, paste, composition, navigation and form reset at the root.

Preserve one hidden input with `state.name`, `state.text`, `state.disabled` and
optional `state.form`; visible cells must not submit duplicate names. Binding
state `pin_fields` and `text` are presentation outputs, not component props.
A complete custom setup must retain the descriptor plugins and field-control
extension for Label/Field integration. Follow the [common authoring
contract](../upgrade/authoring-layers.md) for adapter primitives and ownership.
PinInput is not a collection owner and has no collection-extension setup argument.
