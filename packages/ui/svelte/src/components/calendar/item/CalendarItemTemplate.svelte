<script lang="ts">
	import { Dynamic, toRootProps } from '../../../adapter'
	import type { CalendarItemProps } from './base.component'

	import type { TCalendarItemBinding } from './setup.component'

	let { binding, props }: { binding: TCalendarItemBinding; props: CalendarItemProps } = $props()
</script>

<!-- The grid cell takes focus. The day tile accepts block content. -->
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
	<div class="so-calendar-item__day">
		{#if props.children}{@render props.children({ text: binding.state.text ?? '' })}{:else}{binding.state.text}{/if}
	</div>
</Dynamic>
