<script lang="ts">
	import { Dynamic, toRootProps } from '../../../adapter'
	import type { ToggleGroupItemProps } from './base.component'

	import type { TToggleGroupItemBinding } from './setup.component'

	let { binding, props }: { binding: TToggleGroupItemBinding; props: ToggleGroupItemProps } = $props()
</script>

{#snippet plain()}{binding.state.text}{/snippet}
<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		binding.state,
		[
			binding.state.tag === 'button' ? { type: 'button' } : undefined,
			binding.state.attrs,
			binding.state.aria,
			binding.state.dataset,
		],
		binding.forwardProps,
	)}
	attach={binding.attachElement}
>
	{#if props.leading}{@render props.leading()}{/if}<span class="so-button__text"
		>{@render (props.children ?? plain)({ text: binding.state.text ?? '', selected: binding.state.selected ?? false })}</span
	>{#if props.trailing}{@render props.trailing()}{/if}
</Dynamic>
