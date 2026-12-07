<script lang="ts">
	import {
		clickAction,
		Dynamic,
		fieldText,
		roleIcon,
		toControlAttrs,
		toRootForward,
		toRootProps,
	} from '../../adapter'
	import { Button } from '../button'
	import { Icon } from '../icon'
	import type { NumberInputAttributes, NumberInputProps } from './base.component'
	import type { TNumberInputBinding } from './setup.component'

	let { binding, props }: { binding: TNumberInputBinding; props: NumberInputProps } = $props()

	// Display the editing buffer until the core formats the committed value.
	const text = fieldText(() => binding.state.text)

	const CLOSE = roleIcon('close')
	const MINUS = roleIcon('minus')
	const PLUS = roleIcon('plus')

	const clear = clickAction((event) => {
		event.stopPropagation()
		binding.ctrl.clear()
	})
</script>

<!-- The step controls keep their position after the field. The hidden input submits the numeric value. -->
<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		binding.state,
		[binding.state.attrs, binding.state.dataset],
		toRootForward(binding.forwardProps),
	)}
	attach={binding.attachElement}
>
	{#if props.leading}<div class="so-number-input__leading">{@render props.leading({ ctrl: binding.ctrl })}</div>{/if}<input
		type="text"
		class="so-number-input__input"
		id={binding.state.id}
		placeholder={binding.state.placeholder}
		disabled={binding.state.disabled}
		readonly={binding.state.readonly}
		required={binding.state.required}
		autocomplete="off"
		spellcheck="false"
		{...binding.state.inputAttrs}
		{...binding.state.aria}
		{...binding.state.inputAria}
		{...toControlAttrs<NumberInputAttributes>(binding.forwardProps)}
		{...text}
	/>{#if binding.state.clearable || props.clear || props.trailing}
		<div class="so-number-input__trailing">
			{#if props.clear}
				{@render props.clear({ clear: binding.ctrl.clear })}
			{:else if binding.state.clearable}
				<Button
					embedded="number-input.clear"
					type="button"
					class="so-number-input__clear"
					size={binding.state.size}
					disabled={binding.state.disabled}
					{...binding.state.clearAria}
					{@attach clear}
				>
					<Icon embedded="number-input.clear-icon" tag={CLOSE} size={binding.state.size} />
				</Button>
			{/if}{#if props.trailing}{@render props.trailing({ ctrl: binding.ctrl })}{/if}
		</div>{/if}<div class="so-number-input__stepper">
		<Button
			embedded="number-input.decrement"
			type="button"
			class="so-number-input__decrement"
			size={binding.state.size}
			disabled={binding.state.decrementDisabled}
			{...binding.state.decrementAria}
			{...binding.state.decrementDataset}
		>
			{#if props['decrement-icon']}
				{@render props['decrement-icon']()}
			{:else}
				<Icon embedded="number-input.decrement-icon" tag={MINUS} size={binding.state.size} />
			{/if}
		</Button><Button
			embedded="number-input.increment"
			type="button"
			class="so-number-input__increment"
			size={binding.state.size}
			disabled={binding.state.incrementDisabled}
			{...binding.state.incrementAria}
			{...binding.state.incrementDataset}
		>
			{#if props['increment-icon']}
				{@render props['increment-icon']()}
			{:else}
				<Icon embedded="number-input.increment-icon" tag={PLUS} size={binding.state.size} />
			{/if}
		</Button>
	</div><input
		type="hidden"
		name={binding.state.name}
		value={binding.state.value === undefined ? '' : String(binding.state.value)}
		disabled={binding.state.disabled}
	/>
</Dynamic>
