<script lang="ts">
	import { hasIcon } from '@soxa-ui/setup'
	import { clickAction, Dynamic, roleIcon, toControlAttrs, toRootForward, toRootProps } from '../../../adapter'
	import { Icon } from '../../icon'
	import type { StepperItemAttributes, StepperItemProps } from './base.component'

	import type { TStepperItemBinding } from './setup.component'

	let { binding, props }: { binding: TStepperItemBinding; props: StepperItemProps } = $props()
	const scope = () => ({
		value: binding.state.value ?? '',
		number: binding.state.stepper_number ?? 1,
		active: binding.state.active ?? false,
		completed: binding.state.completed ?? false,
		error: binding.state.error ?? false,
	})
	const activate = clickAction(() => {
		if (binding.state.stepper_interactive) binding.activate()
	})
	const stepIcon = roleIcon(hasIcon('step') ? 'step' : 'arrowRight')
	const errorIcon = roleIcon('error')
	const checkIcon = roleIcon('check')
</script>

<Dynamic rendered={binding.state.rendered} tag="li"
	attributes={toRootProps(binding.state, [binding.state.dataset], toRootForward(binding.forwardProps))}
	attach={binding.attachElement}>
	{#if props.leading}
		<div class="so-stepper-item__leading">{@render props.leading(scope())}</div>
	{/if}
	<svelte:element this={binding.state.stepper_interactive ? 'button' : 'span'} class="so-stepper-item__trigger"
		{...binding.state.aria} {...toControlAttrs<StepperItemAttributes>(binding.forwardProps)}
		type={binding.state.stepper_interactive ? 'button' : undefined}
		disabled={binding.state.stepper_interactive && !binding.state.stepper_canActivate ? true : undefined}
		{@attach activate}>
		<span class="so-stepper-item__indicator" aria-hidden="true">
			{#if props.indicator}
				{@render props.indicator(scope())}
			{:else if binding.state.active || binding.state.error || binding.state.completed}
				<Icon embedded={binding.state.active ? 'stepper.step-icon' : 'stepper.status-icon'}
					class={binding.state.active ? 'so-stepper-item__step-icon' : undefined}
					tag={binding.state.active ? stepIcon : binding.state.error ? errorIcon : checkIcon} size={binding.state.size} />
			{:else}
				{binding.state.stepper_number}
			{/if}
		</span>
		<span class="so-stepper-item__body">
			<span class="so-stepper-item__label">
				{#if props.children}{@render props.children(scope())}{:else}{binding.state.text}{/if}
			</span>
			{#if props.subtitle || binding.state.description}
				<span class="so-stepper-item__description">
					{#if props.subtitle}{@render props.subtitle(scope())}{:else}{binding.state.description}{/if}
				</span>
			{/if}
		</span>
	</svelte:element>
	{#if binding.state.stepper_hasSeparator}
		<span class="so-stepper-item__separator" aria-hidden="true">{@render props.separator?.(scope())}</span>
	{/if}
	{#if props.details}
		<div class="so-stepper-item__details">{@render props.details(scope())}</div>
	{/if}
</Dynamic>
