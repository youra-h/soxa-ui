<script lang="ts">
	import MenuCheckboxItemTemplate from './MenuCheckboxItemTemplate.svelte'
	import { setupMenuCheckboxItem } from './setup.component'
	import type { MenuCheckboxItemProps } from './base.component'

	let { ref = $bindable(), ...props }: MenuCheckboxItemProps = $props()
	const mountId = $props.id()
	const binding = setupMenuCheckboxItem(() => props, mountId, (node) => (ref = node))
</script>

<MenuCheckboxItemTemplate {binding} {props} />
