<script lang="ts">
	import TabsTemplate from './TabsTemplate.svelte'
	import { setupTabs } from './setup.component'
	import type { TabsProps } from './base.component'

	let { ref = $bindable(), ...props }: TabsProps = $props()
	const mountId = $props.id()
	const binding = setupTabs(() => props, mountId, (node) => (ref = node))
</script>

<TabsTemplate {binding} {props} />
