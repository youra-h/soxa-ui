<script lang="ts">
	import { clickAction, Dynamic, toControlAttrs, toRootForward, toRootProps } from '../../../adapter'
	import { ItemRow } from '../../item-row'

	import type { MenuItemAttributes, MenuItemProps } from './base.component'
	import type { TMenuItemBinding } from './setup.component'

	let { binding, props }: { binding: TMenuItemBinding; props: MenuItemProps } = $props()
	const choose = clickAction(() => binding.context?.adapters.menu.choose())
</script>

<!-- Every item has icon and shortcut wrappers without whitespace; the theme hides empty ones with `:empty`. -->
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
		{...toControlAttrs<MenuItemAttributes>(binding.forwardProps)}
		{@attach choose}
	>
		{#snippet leading()}
			<span class="so-menu-item__icon">{@render props.leading?.()}</span>
		{/snippet}
		{#if props.children}
			{@render props.children({ text: binding.state.text ?? '' })}
		{:else}
			{binding.state.text}
		{/if}
		{#snippet trailing()}
			<span class="so-menu-item__shortcut">{@render props.trailing?.()}</span>
		{/snippet}
	</ItemRow>
</Dynamic>
