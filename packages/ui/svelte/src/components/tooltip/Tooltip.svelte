<script lang="ts">
	import TooltipTemplate from './TooltipTemplate.svelte'
	import { setupTooltip } from './setup.component'
	import type { TooltipProps } from './base.component'

	let { ref = $bindable(), ...props }: TooltipProps = $props()
	const mountId = $props.id()
	const binding = setupTooltip(() => props, mountId, (node) => (ref = node))
</script>

<TooltipTemplate {binding} {props} />
