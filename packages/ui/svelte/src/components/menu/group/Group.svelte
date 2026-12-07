<script lang="ts">
	import MenuGroupTemplate from './MenuGroupTemplate.svelte'
	import { setupMenuGroup } from './setup.component'
	import type { MenuGroupProps } from './base.component'

	let { ref = $bindable(), ...props }: MenuGroupProps = $props()
	const mountId = $props.id()
	const binding = setupMenuGroup(() => props, mountId, (node) => (ref = node))
</script>

<MenuGroupTemplate {binding} {props} />
