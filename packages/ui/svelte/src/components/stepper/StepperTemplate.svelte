<script lang="ts">
	import { Dynamic, toRootProps } from '../../adapter'
	import { StepperItem } from './item'
	import type { StepperProps } from './base.component'

	import type { TStepperBinding } from './setup.component'

	let { binding, props }: { binding: TStepperBinding; props: StepperProps } = $props()
</script>

<Dynamic rendered={binding.state.rendered} tag={binding.state.tag}
	attributes={toRootProps(binding.state, [binding.state.attrs, binding.state.dataset, binding.state.aria], binding.forwardProps)}
	attach={binding.attachElement}>
	<ol class="so-stepper__list" role="list">
		{#if props.children}
			{@render props.children()}
		{:else}
			{#each binding.state.shown ?? [] as item (item.uid)}
				{#if props.item}
					{@render props.item({ item })}
				{:else}
					<StepperItem ctrl={item} />
				{/if}
			{/each}
		{/if}
	</ol>
	{@render props.content?.({
		value: binding.state.value, next: binding.next, previous: binding.previous,
		canNext: binding.state.stepper_canNext ?? false, canPrevious: binding.state.stepper_canPrevious ?? false,
	})}
</Dynamic>
