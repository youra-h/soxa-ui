<script lang="ts">
	import SplitterHandleTemplate from './SplitterHandleTemplate.svelte'
	import { setupSplitterHandle } from './setup.component'
	import type { SplitterHandleProps } from './base.component'

	let { ref = $bindable(), ...props }: SplitterHandleProps = $props()
	const mountId = $props.id()

	const binding = setupSplitterHandle(() => props, mountId, (node) => (ref = node))
</script>

<SplitterHandleTemplate {binding} {props} />
