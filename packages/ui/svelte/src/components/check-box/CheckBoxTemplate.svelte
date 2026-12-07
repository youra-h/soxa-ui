<script lang="ts">
	import {
		Dynamic,
		RoleIcon,
		roleIcon,
		toControlAttrs,
		toRootForward,
		toRootProps,
	} from '../../adapter'
	import type { TCheckBoxBinding } from './setup.component'
	import type { CheckBoxAttributes, CheckBoxProps } from './base.component'

	let { binding, props }: { binding: TCheckBoxBinding; props: CheckBoxProps } = $props()
	const CHECK = roleIcon('check')
	const INDETERMINATE = roleIcon('checkIndeterminate')
	const MARK = { class: 'so-check-box__mark' }
</script>

<!--
	The root and its content stay phrasing markup because the control is used inside Label.
	`checked` and `indeterminate` are properties; the mark stays aria-hidden from its label.
-->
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
	<input
		type="checkbox"
		id={binding.state.id}
		name={binding.state.name}
		disabled={binding.state.disabled}
		required={binding.state.required}
		{...binding.state.aria}
		{...toControlAttrs<CheckBoxAttributes>(binding.forwardProps)}
		checked={binding.state.value}
		indeterminate={binding.state.indeterminate}
	/><span class="so-check-box__container" aria-hidden="true">
		{#if binding.state.indeterminate}
			{#if props['indeterminate-icon']}
				{@render props['indeterminate-icon']({
					value: binding.state.value,
					indeterminate: true,
				})}
			{:else}
				<RoleIcon icon={INDETERMINATE} attributes={MARK} />
			{/if}
		{:else if binding.state.value}
			{#if props.icon}
				{@render props.icon({ value: binding.state.value, indeterminate: false })}
			{:else}
				<RoleIcon icon={CHECK} attributes={MARK} />
			{/if}
		{/if}
	</span>
</Dynamic>
