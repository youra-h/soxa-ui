<script lang="ts">
	import PinInputTemplate from './PinInputTemplate.svelte'
	import { setupPinInput } from './setup.component'
	import type { PinInputProps } from './base.component'

	let { ref = $bindable(), ...props }: PinInputProps = $props()
	const mountId = $props.id()
	const binding = setupPinInput(() => props, mountId, (node) => (ref = node))
</script>

<PinInputTemplate {binding} {props} />
