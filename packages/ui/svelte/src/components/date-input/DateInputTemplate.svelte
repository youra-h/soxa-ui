<script lang="ts">
	import { clickAction, Dynamic, TextSpan, roleIcon, toRootProps } from '../../adapter'
	import { Button } from '../button'
	import { Icon } from '../icon'
	import type { DateInputProps } from './base.component'
	import type { TDateInputBinding } from './setup.component'

	let { binding, props }: { binding: TDateInputBinding; props: DateInputProps } = $props()

	const CLOSE = roleIcon('close')

	const clear = clickAction((event) => {
		event.stopPropagation()
		binding.ctrl.clear()
	})
</script>

<!-- Each segment has its own box and keeps its DOM identity while typing. TextSpan handles editing in the segment. -->
<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={{
		id: binding.state.id,
		...toRootProps(binding.state, [binding.state.attrs, binding.state.aria, binding.state.dataset], binding.forwardProps),
	}}
	attach={binding.attachElement}
>
	{#if props.leading}<div class="so-date-input__leading">
			{@render props.leading({ ctrl: binding.ctrl })}
		</div>{/if}<span class="so-date-input__segments" {...binding.state.segmentsAttrs}
		>{#each binding.state.segments ?? [] as segment (segment.key)}{#if segment.type === 'literal'}<span
					class="so-date-input__literal"
					{...segment.aria}>{segment.text}</span
				>{:else}<TextSpan
					class="so-date-input__segment"
					{...segment.attrs}
					{...segment.aria}
					{...segment.dataset}
					text={segment.text}
				/>{/if}{/each}</span
	>{#if binding.state.clearable || props.clear || props.trailing}<div
			class="so-date-input__trailing"
		>
			{#if props.clear}
				{@render props.clear({ clear: binding.ctrl.clear })}
			{:else if binding.state.clearable}
				<Button
					embedded="date-input.clear"
					type="button"
					class="so-date-input__clear"
					size={binding.state.size}
					disabled={binding.state.disabled}
					{...binding.state.clearAria}
					{@attach clear}
				>
					<Icon embedded="date-input.clear-icon" tag={CLOSE} size={binding.state.size} />
				</Button>
			{/if}{#if props.trailing}{@render props.trailing({ ctrl: binding.ctrl })}{/if}
		</div>{/if}<input
		type="hidden"
		name={binding.state.name}
		value={binding.state.value ?? ''}
		disabled={binding.state.disabled}
	/>
</Dynamic>
