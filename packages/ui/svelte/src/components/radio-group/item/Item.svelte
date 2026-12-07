<script lang="ts">
	import RadioGroupItemTemplate from './RadioGroupItemTemplate.svelte'
	import { setupRadioGroupItem } from './setup.component'
	import type { RadioGroupItemProps } from './base.component'

	let { ref = $bindable(), ...props }: RadioGroupItemProps = $props()
	const mountId = $props.id()
	const binding = setupRadioGroupItem(() => props, mountId, (node) => (ref = node))
</script>

<RadioGroupItemTemplate {binding} {props} />
