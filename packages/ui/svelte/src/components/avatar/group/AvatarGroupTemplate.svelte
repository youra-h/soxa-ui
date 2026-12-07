<script lang="ts">
	import { Dynamic, toRootProps } from '../../../adapter'
	import type { AvatarGroupProps } from './base.component'
	import type { TAvatarGroupBinding } from './setup.component'

	let { binding, props }: { binding: TAvatarGroupBinding; props: AvatarGroupProps } = $props()
</script>

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(binding.state, [binding.state.attrs, binding.state.aria, binding.state.dataset], binding.forwardProps)}
	attach={binding.attachElement}
>
	{@render props.children?.()}{#if binding.state.displayOverflow}<span
		class="so-avatar-group__overflow"
	>{@render (props['overflow-content'] ?? plain)({ count: binding.state.overflow ?? 0 })}</span>{/if}
</Dynamic>

{#snippet plain(_scope: { count: number })}
	<span class="so-avatar-group__count">{binding.state.displayOverflow}</span>
{/snippet}
