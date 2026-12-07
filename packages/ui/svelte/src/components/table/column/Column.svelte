<script lang="ts">
	import TableColumnTemplate from './TableColumnTemplate.svelte'
	import { setupTableColumn } from './setup.component'
	import type { TableColumnProps } from './base.component'

	let { ref = $bindable(), ...props }: TableColumnProps = $props()
	const mountId = $props.id()
	const binding = setupTableColumn(() => props, mountId, (node) => (ref = node))
</script>

<TableColumnTemplate {binding} {props} />
