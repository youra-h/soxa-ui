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
