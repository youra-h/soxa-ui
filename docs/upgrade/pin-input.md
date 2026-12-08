# PinInput adoption

## Who is affected

Applications that choose the new PinInput component and tools that enumerate the
Oren or Burg variant catalogs. Existing components need no migration.

## Before

The library had no PinInput component or pin-input entry in the theme catalogs.

## After

After publication, update core, setup, plugins and the adapter together, plus the
selected theme. Import PinInput from the adapter and configure length, characters
or mask. The value is an array of single-character strings; empty positions use
empty strings. See [the component contract](../components/pin-input.md).

Oren and Burg add the pin-input catalog key without changing any existing keys or
values. Existing explicit component lookups remain valid; enumerations see one
additional component. The CLI catalog requires published adapters with PinInput;
the published compatibility floor must be updated before releasing that CLI.

## Verification

Open the PinInput Playground page in the chosen adapter and theme. Check typing,
paste, readonly navigation, Field errors and form submission. Run the compatibility
check after building; the only changes to existing theme declarations are the two
new catalog entries.

PinInput also exports its setup and presentation layers through every adapter's
`/authoring` entry. Oren and Burg add `IPinInputVariants` to their core module
augmentations; existing component registries and variants are unchanged.
See [PinInput API and authoring examples](../components/pin-input.md).
