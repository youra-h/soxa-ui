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
	import type { TInputBinding } from './setup.component'
	import type { InputAttributes, InputProps } from './base.component'

	let { binding, props }: { binding: TInputBinding; props: InputProps } = $props()

	// Do not spread `value`: Svelte would write the node text on every keystroke.
	const text = fieldText(() => binding.state.value)
	const CLOSE = roleIcon('close')
	const clear = clickAction((event) => {
		event.stopPropagation()
		binding.ctrl.clear()
	})
</script>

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
	{#if props.leading}<div class="so-input__leading">
			{@render props.leading({ ctrl: binding.ctrl })}
		</div>{/if}<input
		type="text"
		id={binding.state.id}
		name={binding.state.name}
		disabled={binding.state.disabled}
		readonly={binding.state.readonly}
		required={binding.state.required}
		placeholder={binding.state.placeholder}
		{...binding.state.aria}
		{...toControlAttrs<InputAttributes>(binding.forwardProps)}
		{...text}
	/>{#if binding.state.clearable || props.clear || props.trailing}
		<!-- The clear button and `trailing` are glued: Svelte would keep a space as text. -->
		<div class="so-input__trailing">
			{#if props.clear}
				{@render props.clear({ clear: binding.ctrl.clear })}
			{:else if binding.state.clearable}
				<Button
					embedded="input.clear"
					type="button"
					class="so-input__clear"
					size={binding.state.size}
					disabled={binding.state.disabled}
					{...binding.state.clearAria}
					{@attach clear}
				>
					<Icon embedded="input.clear-icon" tag={CLOSE} size={binding.state.size} />
				</Button>
			{/if}{#if props.trailing}{@render props.trailing({ ctrl: binding.ctrl })}{/if}
		</div>{/if}
</Dynamic>
