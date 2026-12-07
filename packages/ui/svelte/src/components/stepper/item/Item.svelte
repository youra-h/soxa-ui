<script lang="ts">
	import StepperItemTemplate from './StepperItemTemplate.svelte'
	import { setupStepperItem } from './setup.component'
	import type { StepperItemProps } from './base.component'

	let { ref = $bindable(), ...props }: StepperItemProps = $props()
	const mountId = $props.id()
	const binding = setupStepperItem(() => props, mountId, (node) => (ref = node))
</script>

<StepperItemTemplate {binding} {props} />
