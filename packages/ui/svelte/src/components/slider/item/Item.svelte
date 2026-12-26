<script lang="ts">
	import SliderItemTemplate from './SliderItemTemplate.svelte'
	import { setupSliderItem } from './setup.component'
	import type { SliderItemProps } from './base.component'

	let { ref = $bindable(), ...props }: SliderItemProps = $props()
	const mountId = $props.id()
	const binding = setupSliderItem(() => props, mountId, (node) => (ref = node))
</script>

<SliderItemTemplate {binding} />
