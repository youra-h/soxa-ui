<script lang="ts">
	import { Dynamic, toRootProps } from '../../../adapter'

	import type { ListBoxGroupProps } from './base.component'
	import type { TListBoxGroupBinding } from './setup.component'

	let { binding, props }: { binding: TListBoxGroupBinding; props: ListBoxGroupProps } = $props()
</script>

<!-- Parts are adjacent: whitespace between Svelte blocks would become text in the group. -->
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
	{#if binding.state.label}<div class="so-list-box-group__label" {...binding.state.labelAria}>
			{binding.state.label}
		</div>{/if}{@render props.children?.()}
</Dynamic>
