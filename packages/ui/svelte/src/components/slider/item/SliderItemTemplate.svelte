<script lang="ts">
	import { Dynamic, toRootProps } from '../../../adapter'
	import type { TSliderItemBinding } from './setup.component'

	let { binding }: { binding: TSliderItemBinding } = $props()
</script>

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		binding.state,
		[binding.state.attrs, binding.state.dataset],
		binding.forwardProps,
		binding.state.slider_rangeStyle,
	)}
	attach={binding.attachElement}
/>
