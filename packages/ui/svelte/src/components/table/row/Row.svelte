<script lang="ts">
	import TableRowTemplate from './TableRowTemplate.svelte'
	import { setupTableRow } from './setup.component'
	import type { TableRowProps } from './base.component'

	let { ref = $bindable(), ...props }: TableRowProps = $props()
	const mountId = $props.id()
	const binding = setupTableRow(() => props, mountId, (node) => (ref = node))
</script>

<TableRowTemplate {binding} {props} />
