<script lang="ts">
	import ProgressSpinnerTemplate from './ProgressSpinnerTemplate.svelte'
	import { setupProgressSpinner } from './setup.component'
	import type { ProgressSpinnerProps } from './base.component'

	let { ref = $bindable(), ...props }: ProgressSpinnerProps = $props()
	const mountId = $props.id()

	const binding = setupProgressSpinner(() => props, mountId, (node) => (ref = node))
</script>

<ProgressSpinnerTemplate {binding} />
