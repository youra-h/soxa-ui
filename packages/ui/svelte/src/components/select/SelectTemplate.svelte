<script lang="ts">
	import type { ISelectItem, TDrawnEntry } from '@soxa-ui/core'
	import {
		Dynamic,
		roleIcon,
		toControlAttrs,
		toRootForward,
		toRootProps,
		toStyleText,
	} from '../../adapter'
	import { Frame } from '../frame'
	import { Icon } from '../icon'
	import { Input } from '../input'
	import { Tags } from '../tags'
	import { SelectItem } from './item'
	import { SelectGroup } from './group'

	import type { SelectAttributes, SelectProps } from './base.component'
	import type { TSelectBinding } from './setup.component'

	let { binding, props }: { binding: TSelectBinding; props: SelectProps } = $props()

	const ARROW = roleIcon('arrowDown')
</script>

<!--
	Only provided option slots are relayed: snippets are opaque, and an option renders its own
	content without one. Field side slots are always passed because their wrappers exist without
	tags. The arrow class is on the wrapper so a slotted icon rotates too. Openness uses the panel's
	`visible`, not `rendered`: unmounting options would clear the selection. Parts are adjacent:
	Svelte whitespace would become text.
-->
{#snippet entries(list: ReadonlyArray<TDrawnEntry<ISelectItem>>)}
	{#each list as entry (entry.key)}
		{#if entry.kind === 'filler'}
			<div class="so-select__filler" aria-hidden="true" style={toStyleText(entry.style)}></div>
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
			<SelectItem
				ctrl={entry.item}
				leading={props['item-leading'] ? leading : undefined}
				trailing={props['item-trailing'] ? trailing : undefined}
				indicator-icon={props['item-indicator-icon'] ? indicator : undefined}
				children={props.item ? content : undefined}
			/>
		{/if}
	{/each}
{/snippet}
{#snippet fieldLeading()}
	{#if binding.state.tags && binding.state.tags_engine}
		{#if props.tags}
			{@render props.tags({ tags: binding.state.tags, engine: binding.state.tags_engine })}
		{:else}
			<Tags
				embedded="select.tags"
				class="so-select__tags"
				ctrl={binding.state.tags}
				engine={binding.state.tags_engine}
			/>
		{/if}
	{/if}{@render props.leading?.()}
{/snippet}
{#snippet fieldTrailing()}
	<span class="so-select__arrow"
		>{#if props['arrow-icon']}
			{@render props['arrow-icon']()}
		{:else}
			<Icon embedded="select.arrow" tag={ARROW} size={binding.state.size} />
		{/if}</span
	>{@render props.trailing?.()}
{/snippet}
<Dynamic
	rendered={binding.state.rendered}
	tag="div"
	attributes={toRootProps(
		binding.state,
		[binding.state.dataset, binding.state.attrs],
		toRootForward(binding.forwardProps),
	)}
	attach={binding.attachElement}
>
	{#if props.field}
		{@render props.field({ field: binding.ctrl.field })}
	{:else}
		<Input
			embedded="select.field"
			class="so-select__field"
			ctrl={binding.ctrl.field}
			id={binding.state.id}
			leading={fieldLeading}
			trailing={fieldTrailing}
			clear={props.clear}
			{...binding.state.aria}
			{...toControlAttrs<SelectAttributes>(binding.forwardProps)}
		/>
	{/if}<Frame
		onBundleCreate={binding.state.ids_bindPanel}
		embedded="select.frame"
		class="so-select__panel"
		visible={binding.state.visible && binding.state.open}
		strategy="fixed"
		anchor_anchor={binding.rootElement}
		anchor_placement={binding.state.panelPlacement}
		anchor_flip={binding.state.panelFlip}
		anchor_matchWidth={binding.state.autoFitWidth}
		anchor_offset={4}
		{...binding.state.panelDataset}
		{...binding.state.dismiss_ownerAttribute}
	>
		{#if binding.state.handleRendered}
			<div class="so-select__handle" aria-hidden="true"></div>
		{/if}<div class="so-select__list" {...binding.state.listAria}>
			<!-- Options from data from the panel's first opening on (`contentRendered`) -->
			{#if props.children}
				{@render props.children()}
			{:else if binding.state.contentRendered}
				{#each binding.state.drawnSections ?? [] as section, index (section.key)}
					{#if binding.state.groupSeparators && index > 0}<div
							class="so-select__separator"
							aria-hidden="true"
						></div>{/if}{#if section.group}<SelectGroup label={section.group.label}
							>{@render entries(section.entries)}</SelectGroup
						>{:else}{@render entries(section.entries)}{/if}
				{/each}
			{/if}{#if binding.state.shown?.length === 0}
				{@render props.empty?.()}
			{/if}
		</div>
	</Frame>
</Dynamic>
