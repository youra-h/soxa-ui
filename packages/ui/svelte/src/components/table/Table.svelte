<script lang="ts">
	import TableTemplate from './TableTemplate.svelte'
	import { setupTable } from './setup.component'
	import type { TableProps } from './base.component'

	let { ref = $bindable(), ...props }: TableProps = $props()
	const mountId = $props.id()
	const binding = setupTable(() => props, mountId, (node) => (ref = node))
</script>

<TableTemplate {binding} {props} />
