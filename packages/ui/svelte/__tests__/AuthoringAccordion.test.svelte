<script lang="ts">
	/** Own accordion markup over the Soxa setup: sections come as children. */
	import { Dynamic, setupAccordion, toRootProps, type AccordionProps } from '../src/authoring'

	let { ref = $bindable(), ...props }: AccordionProps = $props()
	const mountId = $props.id()

	const binding = setupAccordion(() => props, mountId, (node) => (ref = node))
	const state = binding.state
</script>

<Dynamic
	rendered={state.rendered}
	tag="div"
	attributes={toRootProps(state, [state.attrs], binding.forwardProps)}
	attach={binding.attachElement}
>
	{@render props.children?.()}
</Dynamic>
