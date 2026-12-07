<script lang="ts">
	import { Dynamic, toControlAttrs, toRootForward, toRootProps } from '../../adapter'
	import type { TSwitchBinding } from './setup.component'
	import type { SwitchAttributes, SwitchProps } from './base.component'

	let { binding, props }: { binding: TSwitchBinding; props: SwitchProps } = $props()
</script>

<!-- The root stays phrasing markup for Label; the slotted track content is aria-hidden. -->
<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		binding.state,
		[binding.state.attrs, binding.state.dataset],
		toRootForward(binding.forwardProps),
	)}
	attach={binding.attachElement}
>
	<input
		type="checkbox"
		id={binding.state.id}
		name={binding.state.name}
		disabled={binding.state.disabled}
		required={binding.state.required}
		{...binding.state.aria}
		{...toControlAttrs<SwitchAttributes>(binding.forwardProps)}
		checked={binding.state.value}
	/><span class="so-switch__track" aria-hidden="true">
		<span class="so-switch__track--thumb">
			{@render (binding.state.value ? props.on : props.off)?.({
				value: binding.state.value,
				ctrl: binding.ctrl,
			})}
		</span>
	</span>
</Dynamic>
