<script lang="ts">
	import { Dynamic, toRootProps } from '../../../adapter'

	import type { SelectSeparatorProps } from './base.component'
	import type { TSelectSeparatorBinding } from './setup.component'

	let { binding, props: _props }: { binding: TSelectSeparatorBinding; props: SelectSeparatorProps } = $props()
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
