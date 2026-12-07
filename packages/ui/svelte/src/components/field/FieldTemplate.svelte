<script lang="ts">
	import { Dynamic, roleIcon, toRootProps } from '../../adapter'
	import { Icon } from '../icon'
	import type { FieldProps } from './base.component'
	import type { TFieldBinding } from './setup.component'

	let { binding, props }: { binding: TFieldBinding; props: FieldProps } = $props()

	const ERROR = roleIcon('error')
</script>

<!-- The field keeps a fixed part order and the theme handles direction. The core assigns control links from part text. -->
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
	{#if binding.state.label}
		<label class="so-field__label" {...binding.state.labelAria}>
			{#if props['label-content']}
				{@render props['label-content']()}
			{:else}
				{binding.state.label}
			{/if}
		</label>{/if}<div class="so-field__control">{@render props.children?.()}</div>{#if binding.state.helperRendered}
		<div class="so-field__helper" {...binding.state.helperAria}>
			{#if props['helper-content']}
				{@render props['helper-content']()}
			{:else}
				{binding.state.helper}
			{/if}
		</div>{/if}{#if binding.state.errorRendered}
		<div class="so-field__error" {...binding.state.errorAria}>
			<Icon embedded="field.error-icon" class="so-field__error-icon" tag={ERROR} /><div
				class="so-field__error-text"
			>
				{#if props['error-content']}
					{@render props['error-content']()}
				{:else}
					{binding.state.error}
				{/if}
			</div>
		</div>
	{/if}
</Dynamic>
