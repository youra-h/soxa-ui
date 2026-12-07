<script lang="ts">
	import { clickAction, Dynamic, toControlAttrs, toRootForward, toRootProps } from '../../../adapter'
	import { ItemRow } from '../../item-row'

	import type { MenuRadioItemAttributes, MenuRadioItemProps } from './base.component'
	import type { TMenuRadioItemBinding } from './setup.component'

	let { binding, props }: { binding: TMenuRadioItemBinding; props: MenuRadioItemProps } = $props()
	const check = clickAction(() => binding.context?.adapters.menu.check())
</script>

<!--
	The indicator wrapper also renders when unchecked to preserve the indicator column. It is
	`aria-hidden` because `aria-checked` announces state. Wrappers are adjacent: the theme hides
	empty ones with `:empty`.
-->
{#snippet mark()}
	{#if props['indicator-icon']}
		{@render props['indicator-icon']({ selected: binding.state.selected ?? false })}
	{:else if binding.state.selected}
		<span class="so-menu-item__dot"></span>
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
		{...toControlAttrs<MenuRadioItemAttributes>(binding.forwardProps)}
		{@attach check}
	>
		{#snippet leading()}
			<span class="so-menu-item__indicator" aria-hidden="true">{@render mark()}</span><span
				class="so-menu-item__icon">{@render props.leading?.()}</span
			>
		{/snippet}
		{#if props.children}
			{@render props.children({
				text: binding.state.text ?? '',
				selected: binding.state.selected ?? false,
			})}
		{:else}
			{binding.state.text}
		{/if}
		{#snippet trailing()}
			<span class="so-menu-item__shortcut">{@render props.trailing?.()}</span>
		{/snippet}
	</ItemRow>
</Dynamic>
