<script lang="ts">
	import MenuRadioGroupTemplate from './MenuRadioGroupTemplate.svelte'
	import { setupMenuRadioGroup } from './setup.component'
	import type { MenuRadioGroupProps } from './base.component'

	let { ref = $bindable(), ...props }: MenuRadioGroupProps = $props()
	const mountId = $props.id()
	const binding = setupMenuRadioGroup(() => props, mountId, (node) => (ref = node))
</script>

<MenuRadioGroupTemplate {binding} {props} />
