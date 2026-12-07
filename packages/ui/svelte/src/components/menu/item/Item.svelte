<script lang="ts">
	import MenuItemTemplate from './MenuItemTemplate.svelte'
	import { setupMenuItem } from './setup.component'
	import type { MenuItemProps } from './base.component'

	let { ref = $bindable(), ...props }: MenuItemProps = $props()
	const mountId = $props.id()
	const binding = setupMenuItem(() => props, mountId, (node) => (ref = node))
</script>

<MenuItemTemplate {binding} {props} />
