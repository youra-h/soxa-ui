<script lang="ts">
	import ListBoxGroupTemplate from './ListBoxGroupTemplate.svelte'
	import { setupListBoxGroup } from './setup.component'
	import type { ListBoxGroupProps } from './base.component'

	let { ref = $bindable(), ...props }: ListBoxGroupProps = $props()
	const mountId = $props.id()
	const binding = setupListBoxGroup(() => props, mountId, (node) => (ref = node))
</script>

<ListBoxGroupTemplate {binding} {props} />
