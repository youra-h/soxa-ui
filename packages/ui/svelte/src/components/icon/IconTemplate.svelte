<script lang="ts">
	import { Dynamic, toRootProps } from '../../adapter'
	import type { TIconBinding } from './setup.component'
	import type { IconProps } from './base.component'

	let { binding, props: _props }: { binding: TIconBinding; props: IconProps } = $props()
</script>

<!-- The tag draws the image; every root attribute and attachment reaches it through props. -->
<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		binding.state,
		[binding.state.attrs, binding.state.aria],
		binding.forwardProps,
	)}
	attach={binding.attachElement}
/>
