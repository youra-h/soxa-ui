<script lang="ts">
	import LabelTemplate from './LabelTemplate.svelte'
	import { setupLabel } from './setup.component'
	import type { LabelProps } from './base.component'

	let { ref = $bindable(), ...props }: LabelProps = $props()
	const mountId = $props.id()

	const binding = setupLabel(() => props, mountId, (node) => (ref = node))
</script>

<LabelTemplate {binding} {props} />
