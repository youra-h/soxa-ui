<script lang="ts">
	import ListBoxTemplate from './ListBoxTemplate.svelte'
	import { setupListBox } from './setup.component'
	import type { ListBoxProps } from './base.component'

	let { ref = $bindable(), ...props }: ListBoxProps = $props()
	const mountId = $props.id()
	const binding = setupListBox(() => props, mountId, (node) => (ref = node))
</script>

<ListBoxTemplate {binding} {props} />
