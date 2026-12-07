<script lang="ts">
	import type { TTreeRenderEntry } from '@soxa-ui/core'
	import { Dynamic, toRootProps, toStyleText } from '../../adapter'
	import { TreeItem } from './item'
	import type { TreeProps } from './base.component'

	import type { TTreeBinding } from './setup.component'

	let { binding, props }: { binding: TTreeBinding; props: TreeProps } = $props()
</script>

{#snippet entries(layout: readonly TTreeRenderEntry[])}
	{#each layout as entry (entry.key)}
		{#if entry.kind === 'filler'}
			<div class="so-tree__filler" aria-hidden="true" style={toStyleText(entry.style)}></div>
		{:else}
			<TreeItem {entry} ctrl={entry.item} item={props.item} icon={props['item-icon']} indicator={props['item-indicator-icon']}>
				{@render entries(entry.children)}
			</TreeItem>
		{/if}
	{/each}
{/snippet}

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(binding.state, [binding.state.attrs, binding.state.aria, binding.state.dataset], binding.forwardProps)}
	attach={binding.attachElement}
>
	{#if binding.state.layout?.length}
		{@render entries(binding.state.layout)}
	{:else}
		{@render props.empty?.()}
	{/if}
</Dynamic>
