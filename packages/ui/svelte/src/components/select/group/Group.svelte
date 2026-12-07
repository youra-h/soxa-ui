<script lang="ts">
	import SelectGroupTemplate from './SelectGroupTemplate.svelte'
	import { setupSelectGroup } from './setup.component'
	import type { SelectGroupProps } from './base.component'

	let { ref = $bindable(), ...props }: SelectGroupProps = $props()
	const mountId = $props.id()
	const binding = setupSelectGroup(() => props, mountId, (node) => (ref = node))
</script>

<SelectGroupTemplate {binding} {props} />
