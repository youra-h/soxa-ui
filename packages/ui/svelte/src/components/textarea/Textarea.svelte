<script lang="ts">
	import TextareaTemplate from './TextareaTemplate.svelte'
	import { setupTextarea } from './setup.component'
	import type { TextareaProps } from './base.component'

	let { ref = $bindable(), ...props }: TextareaProps = $props()
	const mountId = $props.id()
	const binding = setupTextarea(() => props, mountId, (node) => (ref = node))
</script>

<TextareaTemplate {binding} {props} />
