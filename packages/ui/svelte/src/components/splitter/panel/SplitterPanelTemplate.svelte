<script lang="ts">
	import { Dynamic, toRootProps } from '../../../adapter'
	import type { SplitterPanelProps } from './base.component'
	import type { TSplitterPanelBinding } from './setup.component'

	let { binding, props }: { binding: TSplitterPanelBinding; props: SplitterPanelProps } = $props()
</script>

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(binding.state, [binding.state.attrs, binding.state.aria, binding.state.dataset], binding.forwardProps, binding.state.panelStyle)}
	attach={binding.attachElement}
>
	{@render props.children?.()}
</Dynamic>
