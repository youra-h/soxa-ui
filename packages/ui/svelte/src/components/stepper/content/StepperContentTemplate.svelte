<script lang="ts">
	import { Dynamic, toRootProps } from '../../../adapter'
	import type { StepperContentProps } from './base.component'

	import type { TStepperContentBinding } from './setup.component'

	let { binding, props }: { binding: TStepperContentBinding; props: StepperContentProps } = $props()
</script>

<Dynamic
	rendered={binding.state.rendered && binding.state.active}
	tag={binding.state.tag}
	attributes={toRootProps(binding.state, [binding.state.attrs, binding.state.dataset, binding.state.aria], binding.forwardProps)}
	attach={binding.attachElement}
>
	{@render props.children?.()}
</Dynamic>
