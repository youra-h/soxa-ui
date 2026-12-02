# Splitter grip appearance

## Who is affected

Applications that set Splitter's `thumb` prop or controller property, or subscribe to
`change:thumb`, need to migrate. Update all Soxa component packages together.
To use the new grip styles, install a release of Oren or Burg that includes them.

## Before

```vue
<Splitter :panels="panels" :thumb="false">
  <!-- Panels and handles -->
</Splitter>
```

```ts
splitter.thumb = false
```

## After

```vue
<Splitter :panels="panels" view="none">
  <!-- Panels and handles -->
</Splitter>
```

```ts
splitter.view = 'none'
```

Remove `thumb=true` to keep the default grip. For a boolean expression, pass
`showGrip ? undefined : 'none'` to `view`. Use `change:view` and the matching adapter
event in place of the old `change:thumb` event. The event reports the old and new view
values. Compare those values with `'none'` when you need to detect a visibility change.

In Oren or Burg, set `view="capsule"`, `view="ribs"`, or `view="rails"` to choose a grip.
Omitting the prop uses the theme's default. With `view="none"`, the divider remains
available for resizing and the decorative grip and its icon are absent.

## Verification

Type-check the application against the updated component packages. Verify pointer and
keyboard resizing with `view="none"`, including when the view changes after mount.
Try both orientations to verify that the grip follows the divider.
