<script lang="ts">
	import { chainHandler, Dynamic, toControlAttrs, toRootForward, toRootProps } from '../../../adapter'

	import type { RadioGroupItemAttributes, RadioGroupItemProps } from './base.component'
	import type { TRadioGroupItemBinding } from './setup.component'

	let { binding, props }: { binding: TRadioGroupItemBinding; props: RadioGroupItemProps } = $props()
</script>

<!--
	The root is a `label`, so clicking its text selects the radio. The input comes before the
	control because the theme draws the focus ring from the input with a sibling selector. Parts
	are adjacent, and the theme hides empty text with `:empty`. Svelte delegates `change` to the
	application root: the group plugin hears it before the model and restores the previous
	selection before Svelte writes the model's updated checked state.
-->
<!--
	The place in the collection (`order`) is not given to the root: the radio group does not lay
	out, and the number would move the radio along a foreign flex row.
-->
<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		{ classes: binding.state.classes, visible: binding.state.visible },
		[binding.state.dataset, binding.state.attrs],
		toRootForward(binding.forwardProps),
	)}
	attach={binding.attachElement}
>
	<input
		class="so-radio-group-item__input"
		type="radio"
		name={binding.state.name}
		value={binding.state.value}
		disabled={binding.state.disabled}
		{...binding.state.aria}
		{...toControlAttrs<RadioGroupItemAttributes>(binding.forwardProps)}
		onchange={chainHandler(() => {
			if (binding.context) binding.context.adapters.activation.active = true
		}, binding.forwardProps.onchange)}
		checked={binding.state.active}
	/><span class="so-radio-group-item__control"
		><span class="so-radio-group-item__indicator"></span></span
	><span class="so-radio-group-item__text"
		>{@render props.children?.({ active: binding.state.active ?? false })}</span
	>
</Dynamic>
