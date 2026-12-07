<script lang="ts">
	import ProgressLinearTemplate from './ProgressLinearTemplate.svelte'
	import { setupProgressLinear } from './setup.component'
	import type { ProgressLinearProps } from './base.component'

	let { ref = $bindable(), ...props }: ProgressLinearProps = $props()
	const mountId = $props.id()

	const binding = setupProgressLinear(() => props, mountId, (node) => (ref = node))
</script>

<ProgressLinearTemplate {binding} />
