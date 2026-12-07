<script lang="ts">
	import { Dynamic, toRootProps } from '../../adapter'
	import { TagsItem } from './item'

	import type { TagsProps } from './base.component'
	import type { TTagsBinding } from './setup.component'

	let { binding, props }: { binding: TTagsBinding; props: TagsProps } = $props()
</script>

<!--
	The `default` slot receives shown tags in scope and replaces the loop. Each tag renders exactly
	once because rendering it twice would overwrite its bundles registry entry.
-->
<Dynamic
	rendered={binding.state.rendered}
	tag="div"
	attributes={toRootProps(
		binding.state,
		[binding.state.attrs, binding.state.aria, binding.state.dataset],
		binding.forwardProps,
	)}
	attach={binding.attachElement}
>
	{#if props.children}
		{@render props.children({ shown: binding.state.shown ?? [] })}
	{:else}
		{#each binding.state.shown ?? [] as tag (tag.uid)}
			{#snippet leading()}{@render props['item-leading']?.({ item: tag })}{/snippet}
			{#snippet content(scope: { text: string; selected: boolean })}
				{@render props.item?.({ ...scope, item: tag })}
			{/snippet}
			{#snippet trailing()}{@render props['item-trailing']?.({ item: tag })}{/snippet}
			{#snippet closeIcon()}
				{@render props['item-close-icon']?.({ item: tag })}
			{/snippet}
			<TagsItem
				ctrl={tag}
				leading={props['item-leading'] ? leading : undefined}
				trailing={props['item-trailing'] ? trailing : undefined}
				close-icon={props['item-close-icon'] ? closeIcon : undefined}
				children={props.item ? content : undefined}
			/>
		{/each}
	{/if}
</Dynamic>
