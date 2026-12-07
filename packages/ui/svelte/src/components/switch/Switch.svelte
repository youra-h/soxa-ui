<script lang="ts">
	import SwitchTemplate from './SwitchTemplate.svelte'
	import { setupSwitch } from './setup.component'
	import type { SwitchProps } from './base.component'

	let { ref = $bindable(), ...props }: SwitchProps = $props()
	const mountId = $props.id()
	const binding = setupSwitch(() => props, mountId, (node) => (ref = node))
</script>

<SwitchTemplate {binding} {props} />
