<script lang="ts">
	import { Dynamic, toRootProps } from '../../../adapter'

	import type { MenuSeparatorProps } from './base.component'
	import type { TMenuSeparatorBinding } from './setup.component'

	let { binding, props: _props }: { binding: TMenuSeparatorBinding; props: MenuSeparatorProps } =
		$props()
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
