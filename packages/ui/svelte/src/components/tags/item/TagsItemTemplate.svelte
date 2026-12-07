<script lang="ts">
	import { clickAction, Dynamic, roleIcon, toControlAttrs, toRootForward, toRootProps } from '../../../adapter'
	import { Button } from '../../button'
	import { ItemRow } from '../../item-row'
	import { Icon } from '../../icon'

	import type { TagsItemAttributes, TagsItemProps } from './base.component'
	import type { TTagsItemBinding } from './setup.component'

	let { binding, props }: { binding: TTagsItemBinding; props: TagsItemProps } = $props()

	const CLOSE = roleIcon('close')

	// Use `action:press`, not click: the row is a `div`, and `TActionPlugin` produces keyboard clicks
	function toggle(): void {
		binding.context?.adapters.selection.toggle()
	}

	// Stopped at the cross: the roots of the tag and the set would give `action:press`,
	// and the Select field the tags stand in would open its panel
	const close = clickAction((event) => {
		event.stopPropagation()
		binding.context?.adapters.tags.close()
	})
</script>

<!--
	The root, not the row, renders the tag appearance: its background and selection must also
	cover the close button beside it. The close button is next to the row because option descendants
	are presentational to screen readers; otherwise its label would be appended to the tag name.
	The row and close button are adjacent: Svelte whitespace would become text.
-->
<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		binding.state,
		[binding.state.rootAria, binding.state.dataset, binding.state.attrs],
		toRootForward(binding.forwardProps),
	)}
	attach={binding.attachElement}
>
	<ItemRow
		embedded="tags.row"
		tag="div"
		direction={binding.state.direction}
		disabled={binding.state.disabled}
		size={binding.state.size}
		variant={binding.state.variant}
		leading={props.leading}
		trailing={props.trailing}
		onActionPress={toggle}
		{...binding.state.aria}
		{...toControlAttrs<TagsItemAttributes>(binding.forwardProps)}
	>
		{#if props.children}
			{@render props.children({
				text: binding.state.text ?? '',
				selected: binding.state.selected ?? false,
			})}
		{:else}
			{binding.state.text}
		{/if}
	</ItemRow>{#if binding.state.tag_closable === true}<Button
		embedded="tags.close"
		type="button"
		class="so-tags-item__close"
		disabled={binding.state.disabled}
		size={binding.state.size}
		{...binding.state.closeAria}
		{@attach close}
	>
		{#if props['close-icon']}
			{@render props['close-icon']()}
		{:else}
			<Icon embedded="tags.close-icon" tag={CLOSE} size={binding.state.size} />
		{/if}
	</Button>{/if}
</Dynamic>
