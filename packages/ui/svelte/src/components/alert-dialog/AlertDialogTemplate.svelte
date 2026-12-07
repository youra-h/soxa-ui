<script lang="ts">
	import type { TAttributesMap } from '@soxa-ui/core'
	import { clickAction, Dynamic, Teleport, roleIcon, toRootProps } from '../../adapter'
	import Backdrop from '../../adapter/backdrop/Backdrop.svelte'
	import { Button } from '../button'
	import { Icon } from '../icon'
	import type { AlertDialogProps } from './base.component'

	import type { TAlertDialogBinding } from './setup.component'

	let { binding, props }: { binding: TAlertDialogBinding; props: AlertDialogProps } = $props()
	const confirm = clickAction(() => binding.ctrl.confirm())
	const cancel = clickAction(() => binding.ctrl.cancel())
	const close = clickAction(() => binding.ctrl.requestClose('button'))
	const PANEL: TAttributesMap = { tabindex: '-1' }
	const CLOSE = roleIcon('close')
</script>

{#if binding.state.rendered}
	<Teleport to={binding.state.target}>
		<Backdrop state={binding.state} /><Dynamic
			rendered
			tag={binding.state.tag}
			attributes={toRootProps(
				binding.state,
				[PANEL, binding.state.attrs, binding.state.aria, binding.state.dataset, binding.state.dismiss_ownerAttribute],
				binding.forwardProps,
			)}
			attach={binding.attachElement}
		>
			<h2 class="so-alert-dialog__title" {...binding.state.titleAria}>{@render props.title?.()}</h2><div
				class="so-alert-dialog__body"
				{...binding.state.bodyAria}
			>{@render props.children?.()}</div><div class="so-alert-dialog__footer">{#if props.footer}
					{@render props.footer({ confirm: binding.ctrl.confirm, cancel: binding.ctrl.cancel })}
				{:else}
					<Button
						embedded="alert-dialog.cancel"
						type="button"
						class="so-alert-dialog__cancel"
						{@attach cancel}
					>{#if props.cancel}{@render props.cancel()}{:else}{binding.state.names_cancel}{/if}</Button><Button
						embedded="alert-dialog.action"
						type="button"
						class="so-alert-dialog__action"
						{@attach confirm}
					>{#if props.action}{@render props.action()}{:else}{binding.state.names_confirm}{/if}</Button>
				{/if}</div>{#if binding.state.closable}
				<Button
					embedded="alert-dialog.close"
					type="button"
					class="so-alert-dialog__close"
					{@attach close}
					{...binding.state.closeAria}
				>
					{#if props['close-icon']}
						{@render props['close-icon']()}
					{:else}
						<Icon embedded="alert-dialog.close-icon" tag={CLOSE} />
					{/if}
				</Button>
			{/if}
		</Dynamic>
	</Teleport>
{/if}
