<script lang="ts">
	import { Dynamic, toRootProps } from '../../adapter'
	import type { SkeletonProps } from './base.component'
	import type { TSkeletonBinding } from './setup.component'

	let { binding, props }: { binding: TSkeletonBinding; props: SkeletonProps } = $props()
</script>

<!-- The wrapper stays mounted with its content. Visibility affects the decorative placeholder. -->
<Dynamic
	rendered
	tag={binding.state.tag}
	attributes={toRootProps(
		{ classes: binding.state.classes, layout_styles: binding.state.layout_styles },
		[binding.state.attrs, binding.state.aria],
		binding.forwardProps,
	)}
	attach={binding.attachElement}
>
	{#if binding.state.present}<div
			class="so-skeleton__placeholder"
			aria-hidden="true"
		></div>{/if}{@render props.children?.()}
</Dynamic>
