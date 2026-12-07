<script lang="ts">
	import { Dynamic, toRootProps } from '../../adapter'
	import type { TBadgeBinding } from './setup.component'
	import type { BadgeProps } from './base.component'

	let { binding, props }: { binding: TBadgeBinding; props: BadgeProps } = $props()
</script>

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		binding.state,
		[binding.state.attrs, binding.state.dataset],
		binding.forwardProps,
	)}
	attach={binding.attachElement}
>
	<span class="so-badge__anchor">{@render props.anchor?.()}</span><span
		class="so-badge__indicator" {...binding.state.aria}
	>{binding.state.displayValue}</span>
</Dynamic>
