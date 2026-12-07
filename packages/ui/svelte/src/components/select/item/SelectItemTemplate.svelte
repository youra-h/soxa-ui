<script lang="ts">
	import {
		clickAction,
		Dynamic,
		roleIcon,
		toControlAttrs,
		toRootForward,
		toRootProps,
	} from '../../../adapter'
	import { ItemRow } from '../../item-row'
	import { Icon } from '../../icon'

	import type { SelectItemAttributes, SelectItemProps } from './base.component'
	import type { TSelectItemBinding } from './setup.component'

	let { binding, props }: { binding: TSelectItemBinding; props: SelectItemProps } = $props()
	const choose = clickAction(() => binding.context?.adapters.select.choose())

	const CHECK = roleIcon('check')
</script>

<!--
	The row tag is fixed (`span`) because `TSelectItem._ariaTag` targets it. The `dataset` is also
	on the row because the theme draws selection and highlight backgrounds on the button.
	The indicator also renders when unselected to reserve space and prevent the row from jumping.
	It is `aria-hidden` because `aria-selected` announces selection to screen readers.
-->
{#snippet mark()}
	<span class="so-select-item__indicator" aria-hidden="true">
		{#if props['indicator-icon']}
			{@render props['indicator-icon']({ selected: binding.state.selected ?? false })}
		{:else if binding.state.selected}
			<Icon embedded="select.indicator" tag={CHECK} size={binding.state.size} />
		{/if}
	</span>
{/snippet}

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(binding.state, [binding.state.dataset, binding.state.attrs], toRootForward(binding.forwardProps))}
	attach={binding.attachElement}
>
	<ItemRow
		embedded="select.row"
		tag="span"
		size={binding.state.size}
		variant={binding.state.variant}
		disabled={binding.state.disabled}
		{...binding.state.aria}
		{...binding.state.dataset}
		{...toControlAttrs<SelectItemAttributes>(binding.forwardProps)}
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
