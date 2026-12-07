<script lang="ts">
	import InputTemplate from './InputTemplate.svelte'
	import { setupInput } from './setup.component'
	import type { InputProps } from './base.component'

	let { ref = $bindable(), ...props }: InputProps = $props()
	const mountId = $props.id()
	const binding = setupInput(() => props, mountId, (node) => (ref = node))
</script>

<InputTemplate {binding} {props} />
