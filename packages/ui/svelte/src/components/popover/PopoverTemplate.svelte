<script lang="ts">
	import { clickAction, Dynamic, roleIcon, toRootProps } from '../../adapter'
	import { Button } from '../button'
	import { Frame } from '../frame'
	import { Icon } from '../icon'
	import type { PopoverProps } from './base.component'
	import type { TPopoverBinding } from './setup.component'

	let { binding, props }: { binding: TPopoverBinding; props: PopoverProps } = $props()

	const CLOSE = roleIcon('close')
	const close = clickAction(() => {
		binding.ctrl.open = false
	})
</script>

<!--
	The trigger is inside the root, so pressing an open trigger remains a press within the owner
	and the panel does not flash. `lazyMount` hides only the snippet; the content wrapper remains.
	Content comes before the close button so opening focuses the first control, with the close button
	as the last Tab stop. Trigger and panel are glued: Svelte would keep a space as text in the root.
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
	{@render props.trigger?.({
		triggerAria: binding.state.triggerAria ?? {},
		triggerDataset: binding.state.triggerDataset ?? {},
	})}<Frame
		embedded="popover.frame"
		class="so-popover__panel"
		tabindex={-1}
		visible={binding.state.visible && binding.state.open}
		contained={binding.state.contained}
		strategy="fixed"
		anchor_anchor={binding.rootElement}
		anchor_placement={binding.state.placement}
		anchor_offset={8}
		{...binding.state.aria}
		{...binding.state.panelDataset}
		{...binding.state.dismiss_ownerAttribute}
	>
		{#if binding.state.handleRendered}<div class="so-popover__handle" aria-hidden="true"
			></div>{/if}<div class="so-popover__content">
			{#if binding.state.contentRendered}{@render props.children?.()}{/if}
		</div>{#if binding.state.closable}
			<Button
				embedded="popover.close"
				type="button"
				class="so-popover__close"
				{@attach close}
				{...binding.state.closeAria}
			>
				{#if props['close-icon']}
					{@render props['close-icon']()}
				{:else}
					<Icon embedded="popover.close-icon" tag={CLOSE} />
				{/if}
			</Button>
		{/if}
	</Frame>
</Dynamic>
