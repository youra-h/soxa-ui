<script lang="ts">
	import ToggleGroupTemplate from './ToggleGroupTemplate.svelte'
	import { setupToggleGroup } from './setup.component'
	import type { ToggleGroupProps } from './base.component'

	let { ref = $bindable(), ...props }: ToggleGroupProps = $props()
	const mountId = $props.id()

	const binding = setupToggleGroup(() => props, mountId, (node) => (ref = node))
</script>

<ToggleGroupTemplate {binding} {props} />
