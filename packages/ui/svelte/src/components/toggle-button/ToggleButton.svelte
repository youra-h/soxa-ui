<script lang="ts">
	import ToggleButtonTemplate from './ToggleButtonTemplate.svelte'
	import { setupToggleButton } from './setup.component'
	import type { ToggleButtonProps } from './base.component'

	let { ref = $bindable(), ...props }: ToggleButtonProps = $props()
	const mountId = $props.id()
	const binding = setupToggleButton(() => props, mountId, (node) => (ref = node))
</script>

<ToggleButtonTemplate {binding} {props} />
