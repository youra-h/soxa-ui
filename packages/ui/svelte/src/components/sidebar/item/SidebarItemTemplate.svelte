<script lang="ts">
	import { Dynamic, toRootProps } from '../../../adapter'
	import type { SidebarItemProps } from './base.component'
	import type { TSidebarItemBinding } from './setup.component'

	let { binding, props }: { binding: TSidebarItemBinding; props: SidebarItemProps } = $props()
</script>

{#snippet label()}{binding.state.text}{/snippet}
<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(binding.state, [{ title: binding.state.text || null }, binding.state.attrs, binding.state.aria, binding.state.dataset], binding.forwardProps)}
	attach={binding.attachElement}
>
	<span class="so-sidebar-item__leading" aria-hidden="true">{@render props.leading?.()}</span>
	<span class="so-sidebar-item__text">
		{@render (props.children ?? label)({ text: binding.state.text ?? '' })}
	</span>
</Dynamic>
