<script lang="ts">
	import SelectItemTemplate from './SelectItemTemplate.svelte'
	import { setupSelectItem } from './setup.component'
	import type { SelectItemProps } from './base.component'

	let { ref = $bindable(), ...props }: SelectItemProps = $props()
	const mountId = $props.id()
	const binding = setupSelectItem(() => props, mountId, (node) => (ref = node))
</script>

<SelectItemTemplate {binding} {props} />
