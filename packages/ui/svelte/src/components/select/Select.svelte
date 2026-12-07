<script lang="ts">
	import SelectTemplate from './SelectTemplate.svelte'
	import { setupSelect } from './setup.component'
	import type { SelectProps } from './base.component'

	let { ref = $bindable(), ...props }: SelectProps = $props()
	const mountId = $props.id()
	const binding = setupSelect(() => props, mountId, (node) => (ref = node))
</script>

<SelectTemplate {binding} {props} />
