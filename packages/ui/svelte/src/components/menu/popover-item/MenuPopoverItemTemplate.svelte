<script lang="ts">
	import { clickAction, Dynamic, roleIcon, toControlAttrs, toRootForward, toRootProps } from '../../../adapter'
	import { ItemRow } from '../../item-row'
	import { Frame } from '../../frame'
	import { Icon } from '../../icon'

	import type { MenuPopoverItemAttributes, MenuPopoverItemProps } from './base.component'
	import type { TMenuPopoverItemBinding } from './setup.component'

	let { binding, props }: { binding: TMenuPopoverItemBinding; props: MenuPopoverItemProps } = $props()
	const expand = clickAction(() => binding.context?.adapters.menu.open())

	const ARROW = roleIcon('arrowRight')
</script>

<!--
	The row text uses the `header` snippet, not `children`: `children` contains the panel content.
	Openness uses the panel's `visible`, not `rendered`; `lazyMount` applies only to its content.
	Parts and the icon wrapper are adjacent: Svelte whitespace would become text, and the theme
	hides an empty icon with `:empty`.
-->
{#snippet arrowIcon()}
	{#if props['arrow-icon']}
		{@render props['arrow-icon']()}
	{:else}
		<Icon embedded="menu.arrow" tag={ARROW} size={binding.state.size} />
	{/if}
{/snippet}

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		binding.state,
		[binding.state.dataset, binding.state.attrs],
		toRootForward(binding.forwardProps),
	)}
	attach={binding.attachElement}
>
	<ItemRow
		embedded="menu.row"
		tag="div"
		size={binding.state.size}
		disabled={binding.state.disabled}
		{...binding.state.aria}
		{...toControlAttrs<MenuPopoverItemAttributes>(binding.forwardProps)}
		{@attach expand}
	>
		{#snippet leading()}
			<span class="so-menu-item__icon">{@render props.leading?.()}</span>
		{/snippet}
		{#if props.header}
			{@render props.header({ text: binding.state.text ?? '', open: binding.state.open ?? false })}
		{:else}
			{binding.state.text}
		{/if}
		{#snippet trailing()}
			<span class="so-menu-item__arrow" aria-hidden="true">{@render arrowIcon()}</span>
		{/snippet}
	</ItemRow><Frame
		embedded="menu.popover-item-frame"
		class="so-menu-item__panel"
		tabindex={-1}
		visible={binding.state.visible && binding.state.open}
		strategy="fixed"
		anchor_anchor={binding.rootElement}
		anchor_placement="end-start"
		{...binding.state.panelAria}
		{...binding.state.dismiss_ownerAttribute}
	>
		<div class="so-menu-item__content">
			{#if binding.state.contentRendered}{@render props.children?.()}{/if}
		</div>
	</Frame>
</Dynamic>
