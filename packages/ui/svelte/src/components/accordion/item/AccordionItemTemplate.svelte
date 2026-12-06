<script lang="ts">
	import type { Snippet } from 'svelte'
	import { clickAction, Dynamic, roleIcon, toControlAttrs, toRootForward, toRootProps } from '../../../adapter'
	import { Button } from '../../button'
	import { Icon } from '../../icon'
	import type { setupAccordionItem } from './setup.component'
	import type { AccordionItemAttributes, AccordionItemProps } from './base.component'

	let { binding, props }: { binding: ReturnType<typeof setupAccordionItem>; props: AccordionItemProps } = $props()
	const toggle = clickAction(() => binding.context?.adapters.selection.toggle())

	const ARROW = roleIcon('arrowRight')
</script>

<!-- Keep the arrow class on its wrapper so both the default icon and a supplied slot rotate with the section. -->
{#snippet arrow(side: 'start' | 'end', slot: Snippet<[{ item: typeof binding.ctrl }]> | undefined)}
	{#if binding.state.arrowPlacement === side}
		<span class="so-accordion-item__arrow">
			{#if slot}
				{@render slot({ item: binding.ctrl })}
			{:else}
				<Icon embedded="accordion.arrow" tag={ARROW} size={binding.state.size} />
			{/if}
		</span>
	{/if}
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
	<Button
		embedded="accordion.header"
		type="button"
		class="so-accordion-item__header"
		view={binding.state.view}
		disabled={binding.state.disabled}
		size={binding.state.size}
		variant={binding.state.variant}
		{...binding.state.aria}
		{...toControlAttrs<AccordionItemAttributes>(binding.forwardProps)}
		{@attach toggle}
	>
		{#snippet leading()}
			{@render arrow('start', props['arrow-icon'])}{@render props.leading?.({
				item: binding.ctrl,
			})}
		{/snippet}
		{#if props.header}
			{@render props.header({
				item: binding.ctrl,
				text: binding.state.text ?? '',
				selected: binding.state.selected ?? false,
			})}
		{:else}
			{binding.state.text}
		{/if}
		{#snippet trailing()}
			{@render props.trailing?.({ item: binding.ctrl })}{@render arrow(
				'end',
				props['arrow-icon'],
			)}
		{/snippet}
	</Button><div class="so-accordion-item__body">
		<div class="so-accordion-item__content" {...binding.state.contentAria}>
			{@render props.children?.({ item: binding.ctrl })}
		</div>
	</div>
</Dynamic>
