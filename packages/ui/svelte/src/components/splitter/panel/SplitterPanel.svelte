<script lang="ts">
	import SplitterPanelTemplate from './SplitterPanelTemplate.svelte'
	import { setupSplitterPanel } from './setup.component'
	import type { SplitterPanelProps } from './base.component'

	let { ref = $bindable(), ...props }: SplitterPanelProps = $props()
	const mountId = $props.id()

	const binding = setupSplitterPanel(() => props, mountId, (node) => (ref = node))
</script>

<SplitterPanelTemplate {binding} {props} />
