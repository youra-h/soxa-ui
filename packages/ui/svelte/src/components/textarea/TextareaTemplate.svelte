<script lang="ts">
	import { Dynamic, textareaText, toControlAttrs, toRootForward, toRootProps } from '../../adapter'
	import type { TTextareaBinding } from './setup.component'
	import type { TextareaAttributes, TextareaProps } from './base.component'

	let { binding, props: _props }: { binding: TTextareaBinding; props: TextareaProps } = $props()

	// On the server the value becomes `<textarea>` content; in the browser it writes as a property.
	const text = textareaText(() => binding.state.value)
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
	<textarea
		id={binding.state.id}
		name={binding.state.name}
		rows={binding.state.rows}
		maxlength={binding.state.maxlength}
		disabled={binding.state.disabled}
		readonly={binding.state.readonly}
		required={binding.state.required}
		placeholder={binding.state.placeholder}
		{...binding.state.aria}
		{...toControlAttrs<TextareaAttributes>(binding.forwardProps)}
		{...text.attributes}
		value={text.value}
	></textarea>{#if binding.state.counter}<div
			class="so-textarea__counter"
			{...binding.state.counterAria}
		>
			{binding.state.names_counter}
		</div>{/if}
</Dynamic>
