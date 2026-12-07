<script lang="ts">
	import FieldTemplate from './FieldTemplate.svelte'
	import { setupField } from './setup.component'
	import type { FieldProps } from './base.component'

	let { ref = $bindable(), ...props }: FieldProps = $props()
	const mountId = $props.id()

	const binding = setupField(() => props, mountId, (node) => (ref = node))
</script>

<FieldTemplate {binding} {props} />
