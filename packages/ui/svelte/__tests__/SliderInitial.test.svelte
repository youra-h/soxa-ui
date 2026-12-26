<script lang="ts">
	import { Slider } from '@soxa-ui/svelte'
	import { createEngineSlider } from '@soxa-ui/core'

	let { external }: { external: boolean } = $props()
	const items: { value: [number, number] }[] = [{ value: [0, 30] }, { value: [70, 100] }]
</script>

<Slider size="lg" engine={external ? createEngineSlider({ items }) : undefined} initial={{ items }}>
	<Slider.Item initial={0} />
	<Slider.Item initial={1} />
</Slider>
