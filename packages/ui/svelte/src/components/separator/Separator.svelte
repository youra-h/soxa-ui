<script lang="ts">
	import SeparatorTemplate from './SeparatorTemplate.svelte'
	import { setupSeparator } from './setup.component'
	import type { SeparatorProps } from './base.component'

	let { ref = $bindable(), ...props }: SeparatorProps = $props()
	const mountId = $props.id()

	const binding = setupSeparator(() => props, mountId, (node) => (ref = node))
</script>

<SeparatorTemplate {binding} />
