<script lang="ts">
	import type { IListBoxItem, TDrawnEntry } from '@soxa-ui/core'
	import { Dynamic, toControlAttrs, toRootForward, toRootProps, toStyleText } from '../../adapter'
	import { ListBoxItem } from './item'
	import { ListBoxGroup } from './group'

	import type { ListBoxAttributes, ListBoxProps } from './base.component'
	import type { TListBoxBinding } from './setup.component'

	let { binding, props }: { binding: TListBoxBinding; props: ListBoxProps } = $props()

	// The Tab stop is supplied below `aria` and consumer attributes, whose `tabindex` takes precedence
	const FOCUSABLE = { tabindex: 0 }
</script>

<!--
	The `aria` set belongs to the list node, not the root: header and footer can contain fields
	and buttons, while ARIA allows only options and groups in a `listbox` (so the separator is silent).
	One loop handles items and fillers: separate loops would remount items. Only provided slots are
	relayed because snippets are opaque. Parts are adjacent: Svelte whitespace would become text.
-->
{#snippet entries(list: ReadonlyArray<TDrawnEntry<IListBoxItem>>)}
	{#each list as entry (entry.key)}
		{#if entry.kind === 'filler'}
			<div
				class="so-list-box__filler"
				aria-hidden="true"
				style={toStyleText(entry.style)}
			></div>
		{:else}
			{#snippet leading()}
				{@render props['item-leading']?.({ item: entry.item })}
			{/snippet}
			{#snippet content(scope: { text: string; selected: boolean })}
				{@render props.item?.({ ...scope, item: entry.item })}
			{/snippet}
			{#snippet trailing()}
				{@render props['item-trailing']?.({ item: entry.item })}
			{/snippet}
			{#snippet indicator(scope: { selected: boolean })}
				{@render props['item-indicator-icon']?.({ ...scope, item: entry.item })}
			{/snippet}
			<ListBoxItem
				ctrl={entry.item}
				leading={props['item-leading'] ? leading : undefined}
				trailing={props['item-trailing'] ? trailing : undefined}
				indicator-icon={props['item-indicator-icon'] ? indicator : undefined}
				children={props.item ? content : undefined}
			/>
		{/if}
	{/each}
{/snippet}
<Dynamic
	rendered={binding.state.rendered}
	tag="div"
	attributes={toRootProps(
		binding.state,
		[binding.state.attrs, binding.state.dataset],
		toRootForward(binding.forwardProps),
	)}
	attach={binding.attachElement}
>
	{@render props.header?.()}<div
		class="so-list-box__list"
		{...FOCUSABLE}
		{...binding.state.aria}
		{...toControlAttrs<ListBoxAttributes>(binding.forwardProps)}
	>
		{#if props.children}
			{@render props.children()}
		{:else}
			{#each binding.state.drawnSections ?? [] as section, index (section.key)}
				{#if binding.state.groupSeparators && index > 0}<div
						class="so-list-box__separator"
						aria-hidden="true"
					></div>{/if}{#if section.group}<ListBoxGroup label={section.group.label}
						>{@render entries(section.entries)}</ListBoxGroup
					>{:else}{@render entries(section.entries)}{/if}
			{/each}
		{/if}{#if binding.state.shown?.length === 0}
			{@render props.empty?.()}
		{/if}
	</div>{@render props.footer?.()}
</Dynamic>
