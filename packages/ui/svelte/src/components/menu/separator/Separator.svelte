<script lang="ts">
	import MenuSeparatorTemplate from './MenuSeparatorTemplate.svelte'
	import { setupMenuSeparator } from './setup.component'
	import type { MenuSeparatorProps } from './base.component'

	let { ref = $bindable(), ...props }: MenuSeparatorProps = $props()
	const mountId = $props.id()
	const binding = setupMenuSeparator(() => props, mountId, (node) => (ref = node))
</script>

<MenuSeparatorTemplate {binding} {props} />
