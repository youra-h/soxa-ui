<script lang="ts">
	import { Dynamic, toRootProps } from '../../../adapter'
	import type { SplitterHandleProps } from './base.component'
	import type { TSplitterHandleBinding } from './setup.component'

	let { binding, props }: { binding: TSplitterHandleBinding; props: SplitterHandleProps } = $props()
</script>

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(binding.state, [binding.state.attrs, binding.state.aria, binding.state.dataset], binding.forwardProps)}
	attach={binding.attachElement}
>
	{#if binding.state.thumbShown}
		<span class="so-splitter__grip" aria-hidden="true">{@render props.icon?.()}</span>
	{/if}
</Dynamic>
