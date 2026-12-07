<script lang="ts">
	import { clickAction, Dynamic, roleIcon, toRootProps } from '../../adapter'
	import { Button } from '../button'
	import { Icon } from '../icon'
	import type { AlertProps } from './base.component'
	import type { TAlertBinding } from './setup.component'

	let { binding, props }: { binding: TAlertBinding; props: AlertProps } = $props()
	const CLOSE = roleIcon('close')
	const close = clickAction(() => binding.ctrl.hide())
</script>

<Dynamic rendered={binding.state.rendered} tag={binding.state.tag} attributes={toRootProps(binding.state, [binding.state.attrs, binding.state.aria, binding.state.dataset], binding.forwardProps)} attach={binding.attachElement}>
	<span class="so-alert__icon" aria-hidden="true">{@render props.icon?.()}</span><div class="so-alert__body">
		<div class="so-alert__title">{@render props.title?.()}</div>
		<div class="so-alert__content">{@render props.children?.()}</div>
	</div><div class="so-alert__action">{@render props.action?.()}</div>{#if binding.state.closable}
		<Button embedded="alert.close" type="button" class="so-alert__close" {@attach close} {...binding.state.closeAria}>
			<span aria-hidden="true">{#if props['close-icon']}{@render props['close-icon']()}{:else}<Icon embedded="alert.close-icon" tag={CLOSE} />{/if}</span>
		</Button>
	{/if}
</Dynamic>
