<script lang="ts">
	import ListBoxSeparatorTemplate from './ListBoxSeparatorTemplate.svelte'
	import { setupListBoxSeparator } from './setup.component'
	import type { ListBoxSeparatorProps } from './base.component'

	let { ref = $bindable(), ...props }: ListBoxSeparatorProps = $props()
	const mountId = $props.id()
	const binding = setupListBoxSeparator(() => props, mountId, (node) => (ref = node))
</script>

<ListBoxSeparatorTemplate {binding} {props} />
