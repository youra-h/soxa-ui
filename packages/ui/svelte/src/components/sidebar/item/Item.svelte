<script lang="ts">
	import SidebarItemTemplate from './SidebarItemTemplate.svelte'
	import { setupSidebarItem } from './setup.component'
	import type { SidebarItemProps } from './base.component'

	let { ref = $bindable(), ...props }: SidebarItemProps = $props()
	const mountId = $props.id()
	const binding = setupSidebarItem(() => props, mountId, (node) => (ref = node))
</script>

<SidebarItemTemplate {binding} {props} />
