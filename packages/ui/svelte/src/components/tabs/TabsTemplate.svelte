<script lang="ts">
	import { Dynamic, toControlAttrs, toRootForward, toRootProps } from '../../adapter'
	import { TabsItem } from './item'

	import type { TabsAttributes, TabsProps } from './base.component'
	import type { TTabsBinding } from './setup.component'

	let { binding, props }: { binding: TTabsBinding; props: TabsProps } = $props()
</script>

<!--
	The `aria` set and consumer attributes belong to the tab list, not the root, because panels
	sit beside the list. The list sits in the bar, while `leading` and `trailing` slots occupy the
	bar edges: ARIA permits only `tab` inside `[role=tablist]`. Panels (`content` slot) stay outside
	the bar, otherwise they would be inside `[role=tablist]`. Parts are adjacent: whitespace between
	Svelte blocks would become text in the bar and root.
-->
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
	<div class="so-tabs__bar" {...binding.state.scrollAttrs}>
		{#if props.leading}
			<div class="so-tabs__leading">{@render props.leading()}</div>
		{/if}<div
			class="so-tabs__list"
			{...binding.state.aria}
			{...toControlAttrs<TabsAttributes>(binding.forwardProps)}
		>
			{#if props.children}
				{@render props.children()}
			{:else}
				{#each binding.state.shown ?? [] as tab (tab.uid)}
					{#snippet leading()}{@render props['item-leading']?.({ item: tab })}{/snippet}
					{#snippet content(scope: { text: string; active: boolean })}
						{@render props.item?.({ ...scope, item: tab })}
					{/snippet}
					{#snippet trailing()}{@render props['item-trailing']?.({ item: tab })}{/snippet}
					{#snippet closeIcon()}
						{@render props['item-close-icon']?.({ item: tab })}
					{/snippet}
					<TabsItem
						ctrl={tab}
						leading={props['item-leading'] ? leading : undefined}
						trailing={props['item-trailing'] ? trailing : undefined}
						close-icon={props['item-close-icon'] ? closeIcon : undefined}
						children={props.item ? content : undefined}
					/>
				{/each}
			{/if}
		</div>{#if props.trailing}
			<div class="so-tabs__trailing">{@render props.trailing()}</div>
		{/if}
	</div>{@render props.content?.()}
</Dynamic>
