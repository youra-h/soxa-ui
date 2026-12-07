<script lang="ts">
	import MenuTemplate from './MenuTemplate.svelte'
	import { setupMenu } from './setup.component'
	import type { MenuProps } from './base.component'

	let { ref = $bindable(), ...props }: MenuProps = $props()
	const mountId = $props.id()
	const binding = setupMenu(() => props, mountId, (node) => (ref = node))
</script>

<MenuTemplate {binding} {props} />
