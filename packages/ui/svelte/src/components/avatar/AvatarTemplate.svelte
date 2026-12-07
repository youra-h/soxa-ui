<script lang="ts">
	import { Dynamic, toRootProps } from '../../adapter'
	import type { AvatarProps } from './base.component'
	import type { TAvatarBinding } from './setup.component'

	let { binding, props }: { binding: TAvatarBinding; props: AvatarProps } = $props()
</script>

<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(binding.state, [binding.state.attrs, binding.state.aria, binding.state.dataset], binding.forwardProps)}
	attach={binding.attachElement}
>
	{#if binding.state.status === 'loaded'}<img
		class="so-avatar__image" src={binding.state.src || undefined} alt=""
	/>{:else}<span
		class="so-avatar__fallback" aria-hidden="true"
	>{@render (props.fallback ?? plain)()}</span>{/if}
</Dynamic>

{#snippet plain()}{binding.state.initials}{/snippet}
