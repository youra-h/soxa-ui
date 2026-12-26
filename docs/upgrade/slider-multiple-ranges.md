# Multiple ranges in Slider

## Who is affected

Existing sliders keep their current behavior. Use the collection API when
each interval needs its own value, form name or disabled state.

## Before

A flat `value` of `[0, 30, 70, 100]` gives four thumbs and one continuous
fill from 0 to 100. A single thumb still uses `origin`.

## After

Bind each pair to a separate item. The slider owns the scale and the minimum
distance between adjacent thumbs.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Slider } from '@soxa-ui/vue'

const first = ref<[number, number]>([0, 30])
const second = ref<[number, number]>([70, 100])
</script>

<template>
  <Slider
    :min="0"
    :max="100"
    :min-steps-between-thumbs="1"
    aria_label="Available intervals"
    :thumb-labels="['First start', 'First end', 'Second start', 'Second end']"
  >
    <Slider.Item v-model:value="first" name="first" />
    <Slider.Item v-model:value="second" name="second" />
  </Slider>
</template>
```

For data-driven rendering, pass `:items="[{ value: [0, 30] }, { value: [70, 100] }]"`.
Use `createEngineSlider({ items })` and pass the resulting `engine` to reuse
controllers across mounts. For server rendering, use `items` or prepare
declarative items with `:initial="{ items }"` on the owner and `:initial="index"`
on each child.

Supply intervals in track order. The slider snaps each pair to the scale
and clamps overlapping endpoints to the preceding interval's end. It keeps
the original inputs for subsequent scale changes. While intervals are
present the owner reports their effective endpoints as a flat array.
Update individual items to edit the intervals. With no visible intervals
the owner displays its own `value` again.

Thumbs can meet by default. Set `minStepsBetweenThumbs` to keep a gap during
interaction. This applies to every pair of neighbors, including the two ends
of each interval. It does not spread out values supplied by the application.

## Verification

Drag the second thumb past 70 in the example. It stops at 69. The second
interval keeps its value. A mark at 50 starts outside both fills and enters
the first fill during this drag.
