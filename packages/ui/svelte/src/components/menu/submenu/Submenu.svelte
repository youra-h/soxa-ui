<script lang="ts" module>
	export { drawItems } from './MenuSubmenuTemplate.svelte'
</script>

<script lang="ts">
	import MenuSubmenuTemplate from './MenuSubmenuTemplate.svelte'
	import { setupMenuSubmenu } from './setup.component'
	import type { MenuSubmenuProps } from './base.component'

	let { ref = $bindable(), ...props }: MenuSubmenuProps = $props()
	const mountId = $props.id()
	const binding = setupMenuSubmenu(() => props, mountId, (node) => (ref = node))
</script>

<MenuSubmenuTemplate {binding} {props} />
