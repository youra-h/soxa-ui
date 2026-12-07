<script lang="ts">
	import { Dynamic, toRootProps } from '../../adapter'
	import type { LabelProps } from './base.component'
	import type { TLabelBinding } from './setup.component'

	let { binding, props }: { binding: TLabelBinding; props: LabelProps } = $props()
</script>

<!-- The first labelable descendant supplies the control. Keep the label contents phrasing-only and omit an empty caption. -->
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
	<span class="so-label__control">{@render props.children?.()}</span><span
		class="so-label__text"
	>
		{#if props.content}
			{@render props.content()}
		{:else if binding.state.text}
			{binding.state.text}
		{/if}
	</span>
</Dynamic>
