<script lang="ts">
	import { Dynamic, toRootProps } from '../../adapter'
	import PinInputCell from './PinInputCell.svelte'
	import type { TPinInputBinding } from './setup.component'
	import type { PinInputProps } from './base.component'

	let { binding }: { binding: TPinInputBinding; props: PinInputProps } = $props()
</script>

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(binding.state, [binding.state.attrs, binding.state.aria, binding.state.dataset], binding.forwardProps)}
	attach={binding.attachElement}
>
	{#each binding.state.pin_fields as field, position (position)}
		{#if field.index < 0}
			<span class="so-pin-input__separator" {...field.attrs}>{field.literal}</span>
		{:else}
			<PinInputCell {field} />
		{/if}
	{/each}
	<input
		type="hidden"
		name={binding.state.name}
		value={binding.state.text}
		disabled={binding.state.disabled}
		form={binding.state.form || undefined}
	/>
</Dynamic>
