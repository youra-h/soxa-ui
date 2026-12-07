<script lang="ts">
	import FrameTemplate from './FrameTemplate.svelte'
	import { setupFrame } from './setup.component'
	import type { FrameProps } from './base.component'

	let { ref = $bindable(), ...props }: FrameProps = $props()
	const mountId = $props.id()
	const binding = setupFrame(() => props, mountId, (node) => (ref = node))
</script>

<FrameTemplate {binding} {props} />
