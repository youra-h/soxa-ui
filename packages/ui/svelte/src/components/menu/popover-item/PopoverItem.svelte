<script lang="ts">
	import MenuPopoverItemTemplate from './MenuPopoverItemTemplate.svelte'
	import { setupMenuPopoverItem } from './setup.component'
	import type { MenuPopoverItemProps } from './base.component'

	let { ref = $bindable(), ...props }: MenuPopoverItemProps = $props()
	const mountId = $props.id()
	const binding = setupMenuPopoverItem(() => props, mountId, (node) => (ref = node))
</script>

<MenuPopoverItemTemplate {binding} {props} />
