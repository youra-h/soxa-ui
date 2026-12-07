<script lang="ts">
	import { Dynamic, toRootProps } from '../../adapter'
	import type { TProgressLinearBinding } from './setup.component'

	let { binding }: { binding: TProgressLinearBinding } = $props()
</script>

<!-- The span root and fill fit inside buttons and labels. The theme draws indeterminate motion on the root. -->
<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		binding.state,
		[binding.state.attrs, binding.state.aria, binding.state.dataset],
		binding.forwardProps,
		binding.state.percentStyle,
	)}
	attach={binding.attachElement}
>
	<span class="so-progress-linear__range"></span>
</Dynamic>
