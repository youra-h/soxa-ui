<script lang="ts">
	import type { TAttributesMap } from '@soxa-ui/core'
	import { clickAction, Dynamic, Teleport, roleIcon, toRootProps } from '../../adapter'
	import Backdrop from '../../adapter/backdrop/Backdrop.svelte'
	import { Button } from '../button'
	import { Icon } from '../icon'
	import type { DialogProps } from './base.component'
	import type { TDialogBinding } from './setup.component'

	let { binding, props }: { binding: TDialogBinding; props: DialogProps } = $props()

	const toggleMaximized = clickAction(() => binding.ctrl.toggleMaximized())
	const close = clickAction(() => binding.ctrl.requestClose('button'))

	// First, below the core sets: focus lands on the panel when it has no focusable content.
	const PANEL: TAttributesMap = { tabindex: '-1' }

	const CLOSE = roleIcon('close')
	const MAXIMIZE = roleIcon('arrowsOutward')
	const RESTORE = roleIcon('arrowsInward')
</script>

<!--
	The backdrop and the panel are siblings, the backdrop first: they share one layer, and the panel
	is on top just by order. Order in the panel — title, body, footer, buttons: the cross is the last
	Tab stop. The buttons are mounted only while on (`{#if}`): the theme relies on their absence
	from the DOM, and a hidden button would still assemble its instance and plugins. The nodes are
	glued: Svelte would keep a space as text, and the theme collapses an empty title and footer by
	`:empty`.
-->
{#if binding.state.rendered}
	<Teleport to={binding.state.target}>
		{#if binding.state.modal}<Backdrop state={binding.state} />{/if}<Dynamic
			rendered
			tag={binding.state.tag}
			attributes={toRootProps(
				binding.state,
				[
					PANEL,
					binding.state.attrs,
					binding.state.aria,
					binding.state.dataset,
					binding.state.dismiss_ownerAttribute,
				],
				binding.forwardProps,
			)}
			attach={binding.attachElement}
		>
			<h2 class="so-dialog__title" {...binding.state.titleAria}
				>{@render props.title?.()}</h2
			><div class="so-dialog__body" {...binding.state.bodyAria}>
				{@render props.children?.()}
			</div><div class="so-dialog__footer">{@render props.footer?.()}</div
			>{#if binding.state.maximizable}
				<Button
					embedded="dialog.maximize"
					type="button"
					class="so-dialog__maximize"
					{@attach toggleMaximized}
					{...binding.state.maximizeAria}
				>
					{#if binding.state.maximized}
						{#if props['restore-icon']}
							{@render props['restore-icon']()}
						{:else}
							<Icon embedded="dialog.restore-icon" tag={RESTORE} />
						{/if}
					{:else if props['maximize-icon']}
						{@render props['maximize-icon']()}
					{:else}
						<Icon embedded="dialog.maximize-icon" tag={MAXIMIZE} />
					{/if}
				</Button>{/if}{#if binding.state.closable}
				<Button
					embedded="dialog.close"
					type="button"
					class="so-dialog__close"
					{@attach close}
					{...binding.state.closeAria}
				>
					{#if props['close-icon']}
						{@render props['close-icon']()}
					{:else}
						<Icon embedded="dialog.close-icon" tag={CLOSE} />
					{/if}
				</Button>{/if}
		</Dynamic>
	</Teleport>
{/if}
