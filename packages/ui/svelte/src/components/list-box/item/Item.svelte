<script lang="ts">
	import ListBoxItemTemplate from './ListBoxItemTemplate.svelte'
	import { setupListBoxItem } from './setup.component'
	import type { ListBoxItemProps } from './base.component'

	let { ref = $bindable(), ...props }: ListBoxItemProps = $props()
	const mountId = $props.id()
	const binding = setupListBoxItem(() => props, mountId, (node) => (ref = node))
</script>

<ListBoxItemTemplate {binding} {props} />
