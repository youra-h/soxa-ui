<script lang="ts">
	import { Dynamic, toRootProps } from '../../adapter'
	import type { setupButton } from './setup.component'
	import type { ButtonProps } from './base.component'

	let { binding, props }: { binding: ReturnType<typeof setupButton>; props: ButtonProps } = $props()
</script>

<!--
	The content falls back to `binding.state.text` in the block of the slot: owners (a tab, a section
	header) hand their markup to the button always. `leading` and `trailing` are usually not set,
	and a block by presence costs no branch then. The parts are glued: Svelte would keep a space
	between them as text.
-->
{#snippet plain()}{binding.state.text}{/snippet}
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
	{#if props.leading}{@render props.leading()}{/if}<span class="so-button__text"
		>{@render (props.children ?? plain)({ text: binding.state.text ?? '' })}</span
	>{#if props.trailing}{@render props.trailing()}{/if}
</Dynamic>
