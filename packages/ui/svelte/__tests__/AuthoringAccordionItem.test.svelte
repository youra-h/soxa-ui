<script lang="ts">
	/** Own section markup over the Soxa setup: the header toggles through the collection. */
	import {
		clickAction,
		Dynamic,
		setupAccordionItem,
		toRootProps,
		type AccordionItemProps,
	} from '../src/authoring'

	let { ref = $bindable(), ...props }: AccordionItemProps = $props()
	const mountId = $props.id()

	const binding = setupAccordionItem(() => props, mountId, (node) => (ref = node))
	const state = binding.state
	const toggle = clickAction(() => binding.context?.adapters.selection.toggle())
</script>

<Dynamic
	rendered={state.rendered}
	tag="section"
	attributes={toRootProps(state, [state.dataset, state.attrs], binding.forwardProps)}
	attach={binding.attachElement}
>
	<button type="button" class="own-header" {...state.aria} {@attach toggle}>{state.text}</button>
	<div class="own-panel" {...state.contentAria}>
		{@render props.children?.({ item: binding.ctrl })}
	</div>
</Dynamic>
