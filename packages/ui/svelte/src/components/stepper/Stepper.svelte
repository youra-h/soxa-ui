<script lang="ts">
	import StepperTemplate from './StepperTemplate.svelte'
	import { setupStepper } from './setup.component'
	import type { StepperProps } from './base.component'

	let { ref = $bindable(), ...props }: StepperProps = $props()
	const mountId = $props.id()
	const binding = setupStepper(() => props, mountId, (node) => (ref = node))
</script>

<StepperTemplate {binding} {props} />
