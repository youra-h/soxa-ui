<script lang="ts">
	import BreadcrumbsItemTemplate from './BreadcrumbsItemTemplate.svelte'
	import { setupBreadcrumbsItem } from './setup.component'
	import type { BreadcrumbsItemProps } from './base.component'

	let { ref = $bindable(), ...props }: BreadcrumbsItemProps = $props()
	const mountId = $props.id()

	const binding = setupBreadcrumbsItem(() => props, mountId, (node) => (ref = node))
</script>

<BreadcrumbsItemTemplate {binding} {props} />
