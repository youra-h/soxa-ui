<script lang="ts">
	import DialogTemplate from './DialogTemplate.svelte'
	import { setupDialog } from './setup.component'
	import type { DialogProps } from './base.component'

	let { ref = $bindable(), ...props }: DialogProps = $props()
	const mountId = $props.id()
	const binding = setupDialog(() => props, mountId, (node) => (ref = node))
</script>

<DialogTemplate {binding} {props} />
