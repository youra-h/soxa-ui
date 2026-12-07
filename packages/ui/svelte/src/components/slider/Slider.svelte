<script lang="ts">
	import SliderTemplate from './SliderTemplate.svelte'
	import { setupSlider } from './setup.component'
	import type { SliderProps } from './base.component'

	let { ref = $bindable(), ...props }: SliderProps = $props()
	const mountId = $props.id()

	const binding = setupSlider(() => props, mountId, (node) => (ref = node))
</script>

<SliderTemplate {binding} {props} />
