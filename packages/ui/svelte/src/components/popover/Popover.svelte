<script lang="ts">
	import PopoverTemplate from './PopoverTemplate.svelte'
	import { setupPopover } from './setup.component'
	import type { PopoverProps } from './base.component'

	let { ref = $bindable(), ...props }: PopoverProps = $props()
	const mountId = $props.id()
	const binding = setupPopover(() => props, mountId, (node) => (ref = node))
</script>

<PopoverTemplate {binding} {props} />
