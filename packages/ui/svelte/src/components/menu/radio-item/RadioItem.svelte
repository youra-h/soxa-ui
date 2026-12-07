<script lang="ts">
	import MenuRadioItemTemplate from './MenuRadioItemTemplate.svelte'
	import { setupMenuRadioItem } from './setup.component'
	import type { MenuRadioItemProps } from './base.component'

	let { ref = $bindable(), ...props }: MenuRadioItemProps = $props()
	const mountId = $props.id()
	const binding = setupMenuRadioItem(() => props, mountId, (node) => (ref = node))
</script>

<MenuRadioItemTemplate {binding} {props} />
