<script lang="ts">
	import NumberInputTemplate from './NumberInputTemplate.svelte'
	import { setupNumberInput } from './setup.component'
	import type { NumberInputProps } from './base.component'

	let { ref = $bindable(), ...props }: NumberInputProps = $props()
	const mountId = $props.id()

	const binding = setupNumberInput(() => props, mountId, (node) => (ref = node))
</script>

<NumberInputTemplate {binding} {props} />
