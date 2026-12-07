<script lang="ts">
	import type { TAttributesMap } from '@soxa-ui/core'
	import { clickAction, Dynamic, Teleport, roleIcon, toRootProps } from '../../adapter'
	import Backdrop from '../../adapter/backdrop/Backdrop.svelte'
	import { Button } from '../button'
	import { Icon } from '../icon'
	import type { DrawerProps } from './base.component'
	import type { TDrawerBinding } from './setup.component'

	let { binding, props }: { binding: TDrawerBinding; props: DrawerProps } = $props()

	const close = clickAction(() => binding.ctrl.requestClose('button'))

	// First, below the core sets: focus lands on the panel when it has no focusable content.
	const PANEL: TAttributesMap = { tabindex: '-1' }

	const CLOSE = roleIcon('close')
</script>

<!--
	The backdrop and the panel are siblings, the backdrop first: they share one layer, and the panel
	is on top just by order. Order in the panel — gesture handle, title, body, footer, cross: it is
	the last Tab stop. The cross is mounted only while on (`{#if}`): the theme relies on its
	absence from the DOM, and a hidden button would still assemble its instance and plugins. The
	nodes are glued: Svelte would keep a space as text, and the theme collapses an empty title and
	footer by `:empty`.
-->
{#if binding.state.rendered}
	<Teleport to={binding.state.target} disabled={binding.state.contained}>
		<Backdrop state={binding.state} /><Dynamic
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
			{#if binding.state.handleRendered}
				<div class="so-drawer__handle" aria-hidden="true"></div>
			{/if}<h2 class="so-drawer__title" {...binding.state.titleAria}
				>{@render props.title?.()}</h2
			><div class="so-drawer__body">
				{@render props.children?.()}
			</div><div class="so-drawer__footer">{@render props.footer?.()}</div
			>{#if binding.state.closable}
				<Button
					embedded="drawer.close"
					type="button"
					class="so-drawer__close"
					{@attach close}
					{...binding.state.closeAria}
				>
					{#if props['close-icon']}
						{@render props['close-icon']()}
					{:else}
						<Icon embedded="drawer.close-icon" tag={CLOSE} />
					{/if}
				</Button>{/if}
		</Dynamic>
	</Teleport>
{/if}
