<script lang="ts">
	import SplitterTemplate from './SplitterTemplate.svelte'
	import { setupSplitter } from './setup.component'
	import type { SplitterProps } from './base.component'

	let { ref = $bindable(), ...props }: SplitterProps = $props()
	const mountId = $props.id()

	const binding = setupSplitter(() => props, mountId, (node) => (ref = node))
</script>

<SplitterTemplate {binding} {props} />
