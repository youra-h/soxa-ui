<script lang="ts">
	import CheckBoxTemplate from './CheckBoxTemplate.svelte'
	import { setupCheckBox } from './setup.component'
	import type { CheckBoxProps } from './base.component'

	let { ref = $bindable(), ...props }: CheckBoxProps = $props()
	const mountId = $props.id()
	const binding = setupCheckBox(() => props, mountId, (node) => (ref = node))
</script>

<CheckBoxTemplate {binding} {props} />
