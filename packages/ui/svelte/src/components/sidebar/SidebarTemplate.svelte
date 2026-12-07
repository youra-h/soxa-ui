<script lang="ts">
	import { Dynamic, toRootProps } from '../../adapter'
	import type { SidebarProps } from './base.component'
	import type { TSidebarBinding } from './setup.component'

	let { binding, props }: { binding: TSidebarBinding; props: SidebarProps } = $props()
</script>

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(binding.state, [binding.state.attrs, binding.state.aria, binding.state.dataset], binding.forwardProps)}
	attach={binding.attachElement}
>
	<div class="so-sidebar__content" inert={binding.state.offcanvasHidden}>
		{@render props.children?.({ collapsed: binding.state.collapsed ?? false })}
	</div>
</Dynamic>
