<script lang="ts">
	import SidebarTemplate from './SidebarTemplate.svelte'
	import { setupSidebar } from './setup.component'
	import type { SidebarProps } from './base.component'

	let { ref = $bindable(), ...props }: SidebarProps = $props()
	const mountId = $props.id()
	const binding = setupSidebar(() => props, mountId, (node) => (ref = node))
</script>

<SidebarTemplate {binding} {props} />
