<script lang="ts">
	import TabsContentTemplate from './TabsContentTemplate.svelte'
	import { setupTabsContent } from './setup.component'
	import type { TabsContentProps } from './base.component'

	let { ref = $bindable(), ...props }: TabsContentProps = $props()
	const mountId = $props.id()
	const binding = setupTabsContent(() => props, mountId, (node) => (ref = node))
</script>

<TabsContentTemplate {binding} {props} />
