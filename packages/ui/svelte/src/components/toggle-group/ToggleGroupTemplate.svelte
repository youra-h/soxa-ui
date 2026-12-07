<script lang="ts">
	import { Dynamic, toRootProps } from '../../adapter'
	import { ToggleGroupItem } from './item'
	import type { ToggleGroupProps } from './base.component'

	import type { TToggleGroupBinding } from './setup.component'

	let { binding, props }: { binding: TToggleGroupBinding; props: ToggleGroupProps } = $props()
</script>

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		binding.state,
		[binding.state.attrs, binding.state.aria, binding.state.dataset],
		binding.forwardProps,
	)}
	attach={binding.attachElement}
>
	{#if props.children}
		{@render props.children()}
	{:else}
		{#each binding.state.shown ?? [] as item (item.uid)}
			{#snippet label(scope: { text: string; selected: boolean })}
				{@render props.item?.({ ...scope, item: item })}
			{/snippet}
			{#snippet leading()}{@render props['item-leading']?.({ item })}{/snippet}
			{#snippet trailing()}{@render props['item-trailing']?.({ item })}{/snippet}
			<ToggleGroupItem ctrl={item} children={props.item ? label : undefined} leading={props['item-leading'] ? leading : undefined} trailing={props['item-trailing'] ? trailing : undefined} />
		{/each}
	{/if}
</Dynamic>
