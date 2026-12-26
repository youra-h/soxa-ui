# Multiple ranges in Slider

## Who is affected

Existing sliders keep their current behavior. Use `rangeMode="multiple"` to
show two or more selected intervals on one track. Custom templates that opt
in can render each entry of `rangeStyles` on a separate `.so-slider__range`
element. The original `rangeStyle` still describes the outer bounds.

## Before

With `value` set to `[0, 30, 70, 100]`, the slider has four thumbs and a
single fill from 0 to 100. This remains the default (`continuous`).

## After

The same flat array can represent two fills, from 0 to 30 and from 70 to 100. Each pair of consecutive thumbs defines an interval.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Slider } from '@soxa-ui/vue'

const values = ref([0, 30, 70, 100])
</script>

<template>
  <Slider
    v-model:value="values"
    range-mode="multiple"
    :min-steps-between-thumbs="1"
    aria_label="Available intervals"
    :thumb-labels="['First start', 'First end', 'Second start', 'Second end']"
  />
</template>
```

The slider snaps and sorts all supplied endpoints before pairing them.
Supply an even number of ordered endpoints to preserve your intended pairs.
With three or more thumbs, an unpaired last thumb remains interactive and
adds no fill. A single thumb still uses `origin`.

Thumbs cannot cross. By default they can meet. Set `minStepsBetweenThumbs`
to keep a gap during interaction. This applies to every pair of neighbors,
including the two ends of each interval. It does not spread out values
supplied by the application.

## Verification

Drag the second thumb past 70 in the example. It stops at 69. Reset the
values and add a mark at 50. It should be outside both fills. Switching to
`continuous` includes the mark without changing the values or firing `commit`.
