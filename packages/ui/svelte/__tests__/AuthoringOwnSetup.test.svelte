<script lang="ts">
	import { TButton } from '@soxa-ui/core'
	import { ButtonDescriptor } from '@soxa-ui/setup'
	import { ButtonTemplate, createSvelteAdapterContext, useAdapter, type ButtonProps } from '../src/authoring'

	let { ref = $bindable(), ...props }: ButtonProps = $props()
	const mountId = $props.id()
	function createBinding() {
	const adapter = createSvelteAdapterContext(ButtonDescriptor(), {
		ctrl: props.ctrl ?? new TButton({ text: 'Own model' }), props, mountId,
	})
	return useAdapter(adapter, () => props, (node) => (ref = node))
	}
	const binding = createBinding()
</script>

<ButtonTemplate {binding} {props} />
