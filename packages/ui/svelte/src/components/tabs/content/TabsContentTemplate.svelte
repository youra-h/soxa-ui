<script lang="ts">
	import { Dynamic, toRootProps } from '../../../adapter'

	import type { TabsContentProps } from './base.component'
	import type { TTabsContentBinding } from './setup.component'

	let { binding, props }: { binding: TTabsContentBinding; props: TabsContentProps } = $props()
</script>

<!-- Renders while the tab with the same `value` is active; without that tab, the panel is empty. -->
<Dynamic
	rendered={binding.state.rendered && binding.state.active}
	tag={binding.state.tag}
	attributes={toRootProps(binding.state, [binding.state.attrs, binding.state.aria], binding.forwardProps)}
	attach={binding.attachElement}
>
	{@render props.children?.()}
</Dynamic>
