<script lang="ts">
	import RadioGroupTemplate from './RadioGroupTemplate.svelte'
	import { setupRadioGroup } from './setup.component'
	import type { RadioGroupProps } from './base.component'

	let { ref = $bindable(), ...props }: RadioGroupProps = $props()
	const mountId = $props.id()
	const binding = setupRadioGroup(() => props, mountId, (node) => (ref = node))
</script>

<RadioGroupTemplate {binding} {props} />
