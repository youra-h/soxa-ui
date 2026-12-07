<script lang="ts">
	import { Dynamic, toRootProps } from '../../adapter'
	import type { TSeparatorBinding } from './setup.component'

	let { binding }: { binding: TSeparatorBinding } = $props()
</script>

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		binding.state,
		[binding.state.attrs, binding.state.aria, binding.state.dataset],
		binding.forwardProps,
	)}
	attach={binding.attachElement}
/>
