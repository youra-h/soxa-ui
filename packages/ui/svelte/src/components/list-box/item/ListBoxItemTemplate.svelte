<script lang="ts">
	import { clickAction, Dynamic, roleIcon, toControlAttrs, toRootForward, toRootProps } from '../../../adapter'
	import { ItemRow } from '../../item-row'
	import { Icon } from '../../icon'

	import type { ListBoxItemAttributes, ListBoxItemProps } from './base.component'
	import type { TListBoxItemBinding } from './setup.component'

	let { binding, props }: { binding: TListBoxItemBinding; props: ListBoxItemProps } = $props()
	const choose = clickAction(() => binding.context?.adapters.list.choose())

	const CHECK = roleIcon('check')
</script>

<!--
	The row tag is fixed (`div`) because `TListBoxItem._ariaTag` targets it. The row (`ItemRow`)
	does not set its own role or `tabindex`; the item set provides them.
	The indicator also renders when unselected to reserve space. It is `aria-hidden` because
	`aria-selected` announces selection to screen readers.
-->
{#snippet mark()}
	<span class="so-list-box-item__indicator" aria-hidden="true">
		{#if props['indicator-icon']}
			{@render props['indicator-icon']({ selected: binding.state.selected ?? false })}
		{:else if binding.state.selected}
			<Icon embedded="list-box.indicator" tag={CHECK} size={binding.state.size} />
		{/if}
	</span>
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
		embedded="list-box.row"
		tag="div"
		view={binding.state.view}
		disabled={binding.state.disabled}
		size={binding.state.size}
		variant={binding.state.variant}
		{...binding.state.aria}
		{...binding.state.dataset}
		{...toControlAttrs<ListBoxItemAttributes>(binding.forwardProps)}
		{@attach choose}
	>
		{#snippet leading()}
			{#if binding.state.indicator === 'start'}{@render mark()}{/if}{@render props.leading?.()}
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
			{@render props.trailing?.()}{#if binding.state.indicator === 'end'}{@render mark()}{/if}
		{/snippet}
	</ItemRow>
</Dynamic>
