<script lang="ts">
	import { Dynamic, toRootProps } from '../../adapter'
	import { Frame } from '../frame'
	import type { TooltipProps } from './base.component'
	import type { TTooltipBinding } from './setup.component'

	let { binding, props }: { binding: TTooltipBinding; props: TooltipProps } = $props()
</script>

<!--
	Only the trigger is in the root: the cursor on the trigger is on the root, which owns the hover
	target. Trigger and panel are glued: Svelte would keep a space as text in the root.
-->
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
	{@render props.trigger?.({ triggerAria: binding.state.triggerAria ?? {} })}<Frame
		embedded="tooltip.frame"
		class="so-tooltip__panel"
		visible={binding.state.visible && binding.state.open}
		strategy="fixed"
		anchor_anchor={binding.rootElement}
		anchor_placement={binding.state.placement}
		anchor_offset={6}
		{...binding.state.aria}
		{...binding.state.dismiss_ownerAttribute}
	>
		<div class="so-tooltip__content">{@render props.children?.()}</div>
	</Frame>
</Dynamic>
