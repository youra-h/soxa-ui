<script lang="ts">
	import { clickAction, Dynamic, roleIcon, toControlAttrs, toRootForward, toRootProps } from '../../../adapter'
	import { Button } from '../../button'
	import { Icon } from '../../icon'

	import type { TabsItemAttributes, TabsItemProps } from './base.component'
	import type { TTabsItemBinding } from './setup.component'

	let { binding, props }: { binding: TTabsItemBinding; props: TabsItemProps } = $props()

	const CLOSE = roleIcon('close')

	const activate = clickAction(() => {
		if (binding.context) binding.context.adapters.activation.active = true
	})

	// Stopped at the cross: the roots of the tab and the set would give `action:press`
	const close = clickAction((event) => {
		event.stopPropagation()
		binding.context?.adapters.tabs.close()
	})
</script>

<!--
	The close button is next to the row: HTML forbids an interactive child of
	`<button role="tab">`, and its label would be included in the tab name. The row and close
	button are adjacent: Svelte whitespace would become text.
-->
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
		embedded="tabs.row"
		type="button"
		disabled={binding.state.disabled}
		size={binding.state.size}
		variant={binding.state.variant}
		leading={props.leading}
		trailing={props.trailing}
		{...binding.state.aria}
		{...toControlAttrs<TabsItemAttributes>(binding.forwardProps)}
		{@attach activate}
	>
		{#if props.children}
			{@render props.children({ text: binding.state.text ?? '', active: binding.state.active ?? false })}
		{:else}
			{binding.state.text}
		{/if}
	</Button>{#if binding.state.tab_closable === true}<Button
		embedded="tabs.close"
		type="button"
		class="so-tabs-item__close"
		disabled={binding.state.disabled}
		size={binding.state.size}
		{...binding.state.closeAria}
		{@attach close}
	>
		{#if props['close-icon']}
			{@render props['close-icon']()}
		{:else}
			<Icon embedded="tabs.close-icon" tag={CLOSE} size={binding.state.size} />
		{/if}
	</Button>{/if}
</Dynamic>
