<script lang="ts">
	import StepperContentTemplate from './StepperContentTemplate.svelte'
	import { setupStepperContent } from './setup.component'
	import type { StepperContentProps } from './base.component'

	let { ref = $bindable(), ...props }: StepperContentProps = $props()
	const mountId = $props.id()

	const binding = setupStepperContent(() => props, mountId, (node) => (ref = node))
</script>

<StepperContentTemplate {binding} {props} />
