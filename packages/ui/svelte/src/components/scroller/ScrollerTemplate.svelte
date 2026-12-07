<script lang="ts">
	import { Dynamic, roleIcon, toRootProps } from '../../adapter'
	import { Button } from '../button'
	import { Icon } from '../icon'
	import type { ScrollerProps } from './base.component'
	import type { TScrollerBinding } from './setup.component'

	let { binding, props }: { binding: TScrollerBinding; props: ScrollerProps } = $props()

	// The theme mirrors the shared arrow for the previous direction.
	const ARROW = roleIcon('arrowRight')

	// Firefox can restore disabled before hydration. Pass its button attribute through as HTML.
	const arrowAttributes = { autocomplete: 'off' }
</script>

<!-- The viewport contains the scrolling row. The paging buttons stay outside its ARIA role. -->
<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		binding.state,
		[binding.state.attrs, binding.state.aria, binding.state.dataset],
		binding.forwardProps,
	)}
	attach={binding.attachElement}
>
	<Button
		embedded="scroller.prev"
		type="button"
		{...arrowAttributes}
		class="so-scroller__prev"
		size={binding.state.size}
		disabled={binding.state.prevDisabled}
		{...binding.state.prevAria}
	>
		{#if props['prev-icon']}
			{@render props['prev-icon']()}
		{:else}
			<Icon embedded="scroller.prev-icon" tag={ARROW} size={binding.state.size} />
		{/if}
	</Button><div
		class="so-scroller__viewport"
		{...{ tabindex: binding.state.viewportTabIndex }}
		{...binding.state.viewportAria}
	>
		{@render props.children?.()}
	</div><Button
		embedded="scroller.next"
		type="button"
		{...arrowAttributes}
		class="so-scroller__next"
		size={binding.state.size}
		disabled={binding.state.nextDisabled}
		{...binding.state.nextAria}
	>
		{#if props['next-icon']}
			{@render props['next-icon']()}
		{:else}
			<Icon embedded="scroller.next-icon" tag={ARROW} size={binding.state.size} />
		{/if}
	</Button>
</Dynamic>
