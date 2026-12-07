<script lang="ts">
	import { Dynamic, toRootProps } from '../../adapter'
	import type { TProgressSpinnerBinding } from './setup.component'

	let { binding }: { binding: TProgressSpinnerBinding } = $props()
</script>

<!-- The span root fits inside buttons and labels. The decorative ring uses a normalized path length of one. -->
<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		binding.state,
		[binding.state.attrs, binding.state.aria, binding.state.dataset],
		binding.forwardProps,
		binding.state.fractionStyle,
	)}
	attach={binding.attachElement}
>
	<svg class="so-progress-spinner__ring" viewBox="0 0 16 16" aria-hidden="true">
		<circle class="so-progress-spinner__track" cx="8" cy="8" r="7" />
		<circle class="so-progress-spinner__range" cx="8" cy="8" r="7" pathLength="1" />
		<circle class="so-progress-spinner__runner" cx="8" cy="8" r="7" pathLength="1" />
	</svg>
</Dynamic>
