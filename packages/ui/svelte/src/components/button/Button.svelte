<script lang="ts">
	import ButtonTemplate from './ButtonTemplate.svelte'
	import { setupButton } from './setup.component'
	import type { ButtonProps } from './base.component'

	let { ref = $bindable(), ...props }: ButtonProps = $props()
	const mountId = $props.id()
	const binding = setupButton(() => props, mountId, (node) => (ref = node))
</script>

<ButtonTemplate {binding} {props} />
