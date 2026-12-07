<script lang="ts">
	import TabsItemTemplate from './TabsItemTemplate.svelte'
	import { setupTabsItem } from './setup.component'
	import type { TabsItemProps } from './base.component'

	let { ref = $bindable(), ...props }: TabsItemProps = $props()
	const mountId = $props.id()
	const binding = setupTabsItem(() => props, mountId, (node) => (ref = node))
</script>

<TabsItemTemplate {binding} {props} />
