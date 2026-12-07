<script lang="ts">
	import { Dynamic, toControlAttrs, toRootForward, toRootProps } from '../../../adapter'
	import { ItemRow } from '../../item-row'
	import { Button } from '../../button'
	import { Menu } from '../../menu'
	import { BreadcrumbsOverflowItem } from '../overflow-item'
	import type { BreadcrumbsItemAttributes, BreadcrumbsItemProps } from './base.component'

	import type { TBreadcrumbsItemBinding } from './setup.component'

	let { binding, props }: { binding: TBreadcrumbsItemBinding; props: BreadcrumbsItemProps } = $props()
</script>

{#snippet content()}
	{#if props.children}
		{@render props.children({ text: binding.state.text ?? '', active: binding.state.active ?? false })}
	{:else}
		{binding.state.text}
	{/if}
{/snippet}

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		{ ...binding.state, visible: binding.state.visible && binding.state.breadcrumbs_shown },
		[binding.state.dataset],
		toRootForward(binding.forwardProps),
	)}
	attach={binding.attachElement}
>
	{#if binding.state.breadcrumbs_separator}
		<span class="so-breadcrumbs__separator" aria-hidden="true"></span>
	{/if}<ItemRow
		embedded="breadcrumbs.row"
		tag="a"
		class="so-breadcrumbs__link"
		size={binding.state.size}
		variant={binding.state.variant}
		disabled={binding.state.disabled}
		{...binding.state.attrs}
		{...binding.state.aria}
		{...toControlAttrs<BreadcrumbsItemAttributes>(binding.forwardProps)}
		leading={props.leading}
		trailing={props.trailing}
		children={content}
	/>{#if binding.state.breadcrumbs_menu}
		<span class="so-breadcrumbs__separator" aria-hidden="true"></span><Menu
			embedded="breadcrumbs.menu"
			ctrl={binding.state.breadcrumbs_menu}
			class="so-breadcrumbs__overflow"
		>
			{#snippet trigger({ triggerAria, triggerDataset })}
				<Button
					embedded="breadcrumbs.trigger"
					type="button"
					class="so-breadcrumbs__trigger"
					size={binding.state.size}
					{...triggerAria}
					{...triggerDataset}
					{...binding.state.breadcrumbs_overflowAria}
				>&#8230;</Button>
			{/snippet}
			{#each binding.state.breadcrumbs_overflowEntries ?? [] as entry (entry.item.uid)}
				<BreadcrumbsOverflowItem ctrl={entry.menuItem} {...entry.item.attrs.toObject()}>
					{entry.item.text}
				</BreadcrumbsOverflowItem>
			{/each}
		</Menu>
	{/if}
</Dynamic>
