<script lang="ts">
	import BreadcrumbsTemplate from './BreadcrumbsTemplate.svelte'
	import { setupBreadcrumbs } from './setup.component'
	import type { BreadcrumbsProps } from './base.component'

	let { ref = $bindable(), ...props }: BreadcrumbsProps = $props()
	const mountId = $props.id()

	const binding = setupBreadcrumbs(() => props, mountId, (node) => (ref = node))
</script>

<BreadcrumbsTemplate {binding} {props} />
