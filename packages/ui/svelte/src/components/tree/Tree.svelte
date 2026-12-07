<script lang="ts">
	import TreeTemplate from './TreeTemplate.svelte'
	import { setupTree } from './setup.component'
	import type { TreeProps } from './base.component'

	let { ref = $bindable(), ...props }: TreeProps = $props()
	const mountId = $props.id()
	const binding = setupTree(() => props, mountId, (node) => (ref = node))
</script>

<TreeTemplate {binding} {props} />
