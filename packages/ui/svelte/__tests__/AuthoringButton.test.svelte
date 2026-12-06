<script lang="ts">
	/** Own button markup over the Soxa setup from `/authoring`. */
	import { Dynamic, setupButton, toRootProps, type ButtonProps } from '../src/authoring'

	let { ref = $bindable(), ...props }: ButtonProps = $props()
	const mountId = $props.id()

	const binding = setupButton(() => props, mountId, (node) => (ref = node))
	const state = binding.state
</script>

<Dynamic
	rendered={state.rendered}
	tag={state.tag}
	attributes={toRootProps(
		state,
		[state.attrs, state.aria, state.dataset],
		binding.forwardProps,
	)}
	attach={binding.attachElement}
>
	<em class="own-text">{state.text}</em>
</Dynamic>
