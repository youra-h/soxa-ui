# Migrating to the shared press effect

## Who is affected

Applications and themes that set the published `--so-button-press-effect` CSS variable.

## Before

```css
.actions {
  --so-button-press-effect: translateY(1px);
}
```

## After

```css
.actions {
  --so-press-effect: translateY(1px);
}
```

The variable also applies to ListBox item rows and Accordion headers. To scope an effect
to one control, set the variable on that control. Use `none` to cancel an inherited effect.

## Verification

Press a control in the configured scope. Its content should move during the press,
and a press at the edge should still activate the control on release. Check that the
effect stays off in reduced-motion mode and where the variable is set to `none`.
