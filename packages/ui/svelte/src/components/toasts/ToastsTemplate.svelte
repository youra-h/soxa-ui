<script lang="ts">
	import type { TToastsItemType } from '@soxa-ui/core'
	import { Dynamic, Teleport, toRootProps } from '../../adapter'
	import { ToastsItem } from './item'
	import type { ToastsProps } from './base.component'

	import type { TToastsBinding } from './setup.component'

	let { binding, props }: { binding: TToastsBinding; props: ToastsProps } = $props()
</script>

<!-- Render the application even before the live region has any toasts. -->
{@render props.children?.()}{#if binding.state.rendered}
	<Teleport to={binding.state.target}>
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
			<ol class="so-toasts__list">
				{#each binding.state.shown ?? [] as item (item.uid)}
					{#snippet icon(scope: { type: TToastsItemType | undefined })}
						{@render props['item-icon']?.({ ...scope, item })}
					{/snippet}
					{#snippet text(scope: { text: string })}
						{@render props.item?.({ ...scope, item })}
					{/snippet}
					{#snippet content()}
						{@render props['item-content']?.({ item })}
					{/snippet}
					{#snippet closeIcon()}
						{@render props['item-close-icon']?.({ item })}
					{/snippet}
					<ToastsItem
						ctrl={item}
						icon={props['item-icon'] ? icon : undefined}
						content={props['item-content'] ? content : undefined}
						close-icon={props['item-close-icon'] ? closeIcon : undefined}
						children={props.item ? text : undefined}
					/>
				{/each}
			</ol>
		</Dynamic>
	</Teleport>
{/if}
