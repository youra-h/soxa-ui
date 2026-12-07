<script lang="ts">
	import { Dynamic, toRootProps } from '../../adapter'
	import type { SplitterProps } from './base.component'
	import type { TSplitterBinding } from './setup.component'

	let { binding, props }: { binding: TSplitterBinding; props: SplitterProps } = $props()
</script>

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(binding.state, [binding.state.attrs, binding.state.aria, binding.state.dataset], binding.forwardProps, binding.state.splitterStyle)}
	attach={binding.attachElement}
>
	{@render props.children?.()}
</Dynamic>
