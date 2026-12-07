<script lang="ts">
	import { Dynamic, toRootProps } from '../../adapter'
	import { RadioGroupItem } from './item'

	import type { RadioGroupProps } from './base.component'
	import type { TRadioGroupBinding } from './setup.component'

	let { binding, props }: { binding: TRadioGroupBinding; props: RadioGroupProps } = $props()
</script>

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		binding.state,
		[binding.state.attrs, binding.state.aria, binding.state.dataset],
		binding.forwardProps,
	)}
	attach={binding.attachElement}
>
	{#if props.children}
		{@render props.children()}
	{:else}
		{#each binding.state.shown ?? [] as radio (radio.uid)}
			{#snippet label(scope: { active: boolean })}
				{@render props.item?.({ ...scope, item: radio })}
			{/snippet}
			<RadioGroupItem ctrl={radio} children={props.item ? label : undefined} />
		{/each}
	{/if}
</Dynamic>
