<script lang="ts">
	import ToggleGroupItemTemplate from './ToggleGroupItemTemplate.svelte'
	import { setupToggleGroupItem } from './setup.component'
	import type { ToggleGroupItemProps } from './base.component'

	let { ref = $bindable(), ...props }: ToggleGroupItemProps = $props()
	const mountId = $props.id()

	const binding = setupToggleGroupItem(() => props, mountId, (node) => (ref = node))
</script>

<ToggleGroupItemTemplate {binding} {props} />
