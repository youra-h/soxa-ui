<script lang="ts">
	import AlertDialogTemplate from './AlertDialogTemplate.svelte'
	import { setupAlertDialog } from './setup.component'
	import type { AlertDialogProps } from './base.component'

	let { ref = $bindable(), ...props }: AlertDialogProps = $props()
	const mountId = $props.id()
	const binding = setupAlertDialog(() => props, mountId, (node) => (ref = node))
</script>

<AlertDialogTemplate {binding} {props} />
