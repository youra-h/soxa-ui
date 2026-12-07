<script lang="ts">
	import ScrollerTemplate from './ScrollerTemplate.svelte'
	import { setupScroller } from './setup.component'
	import type { ScrollerProps } from './base.component'

	let { ref = $bindable(), ...props }: ScrollerProps = $props()
	const mountId = $props.id()

	const binding = setupScroller(() => props, mountId, (node) => (ref = node))
</script>

<ScrollerTemplate {binding} {props} />
