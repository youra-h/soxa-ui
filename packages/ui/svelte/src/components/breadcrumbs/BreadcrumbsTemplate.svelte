<script lang="ts">
	import { Dynamic, toRootProps } from '../../adapter'
	import { BreadcrumbsItem } from './item'
	import type { BreadcrumbsProps } from './base.component'

	import type { TBreadcrumbsBinding } from './setup.component'

	let { binding, props }: { binding: TBreadcrumbsBinding; props: BreadcrumbsProps } = $props()
</script>

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(binding.state, [binding.state.attrs, binding.state.aria, binding.state.dataset], binding.forwardProps)}
	attach={binding.attachElement}
>
	<ol class="so-breadcrumbs__list">
		{#if props.children}
			{@render props.children()}
		{:else}
			{#each binding.state.shown ?? [] as item (item.uid)}
				{#snippet leading()}{@render props['item-leading']?.({ item })}{/snippet}
				{#snippet trailing()}{@render props['item-trailing']?.({ item })}{/snippet}
				{#snippet content(scope: { text: string; active: boolean })}
					{@render props.item?.({ ...scope, item })}
				{/snippet}
				<BreadcrumbsItem
					ctrl={item}
					leading={props['item-leading'] ? leading : undefined}
					trailing={props['item-trailing'] ? trailing : undefined}
					children={props.item ? content : undefined}
				/>
			{/each}
		{/if}
	</ol>
</Dynamic>
