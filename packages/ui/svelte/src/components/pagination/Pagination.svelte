<script lang="ts">
	import PaginationTemplate from './PaginationTemplate.svelte'
	import { setupPagination } from './setup.component'
	import type { PaginationProps } from './base.component'

	let { ref = $bindable(), ...props }: PaginationProps = $props()
	const mountId = $props.id()

	const binding = setupPagination(() => props, mountId, (node) => (ref = node))
</script>

<PaginationTemplate {binding} {props} />
