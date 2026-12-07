<script lang="ts">
	import DrawerTemplate from './DrawerTemplate.svelte'
	import { setupDrawer } from './setup.component'
	import type { DrawerProps } from './base.component'

	let { ref = $bindable(), ...props }: DrawerProps = $props()
	const mountId = $props.id()
	const binding = setupDrawer(() => props, mountId, (node) => (ref = node))
</script>

<DrawerTemplate {binding} {props} />
