<script lang="ts">
	import SelectSeparatorTemplate from './SelectSeparatorTemplate.svelte'
	import { setupSelectSeparator } from './setup.component'
	import type { SelectSeparatorProps } from './base.component'

	let { ref = $bindable(), ...props }: SelectSeparatorProps = $props()
	const mountId = $props.id()
	const binding = setupSelectSeparator(() => props, mountId, (node) => (ref = node))
</script>

<SelectSeparatorTemplate {binding} {props} />
