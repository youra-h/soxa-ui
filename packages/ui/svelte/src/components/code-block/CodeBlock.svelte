<script lang="ts">
	import CodeBlockTemplate from './CodeBlockTemplate.svelte'
	import { setupCodeBlock } from './setup.component'
	import type { CodeBlockProps } from './base.component'

	let { ref = $bindable(), ...props }: CodeBlockProps = $props()
	const mountId = $props.id()
	const binding = setupCodeBlock(() => props, mountId, (node) => (ref = node))
</script>

<CodeBlockTemplate {binding} {props} />
