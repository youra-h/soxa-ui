<script lang="ts">
	import ToastsTemplate from './ToastsTemplate.svelte'
	import { setupToasts } from './setup.component'
	import type { ToastsProps } from './base.component'

	let { ref = $bindable(), ...props }: ToastsProps = $props()
	const mountId = $props.id()

	const binding = setupToasts(() => props, mountId, (node) => (ref = node))
</script>

<ToastsTemplate {binding} {props} />
