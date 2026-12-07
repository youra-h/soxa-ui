<script lang="ts">
	import { Dynamic, Teleport, toRootProps } from '../../adapter'
	import type { FrameProps } from './base.component'
	import type { TFrameBinding } from './setup.component'

	let { binding, props }: { binding: TFrameBinding; props: FrameProps } = $props()
</script>

{#if binding.state.rendered}
	<Teleport to={binding.state.target} disabled={binding.state.contained}>
		<Dynamic
			rendered
			tag={binding.state.tag}
			attributes={toRootProps(
				binding.state,
				[binding.state.attrs, binding.state.aria, binding.state.dataset],
				binding.forwardProps,
			)}
			attach={binding.attachElement}
		>
			{@render props.children?.()}
		</Dynamic>
	</Teleport>
{/if}
