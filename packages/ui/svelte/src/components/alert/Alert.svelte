<script lang="ts">
	import AlertTemplate from './AlertTemplate.svelte'
	import { setupAlert } from './setup.component'
	import type { AlertProps } from './base.component'

	let { ref = $bindable(), ...props }: AlertProps = $props()
	const mountId = $props.id()

	const binding = setupAlert(() => props, mountId, (node) => (ref = node))
</script>

<AlertTemplate {binding} {props} />
