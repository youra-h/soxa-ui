import { TooltipDescriptor } from '@soxa-ui/setup'
import { useAdapter, useExpose, createVueAdapterContext, type SetupContext } from '../../adapter'
import BaseTooltip, { type TooltipProps } from './base.component'

/**
 * No logic lives here: hover, keyboard focus, presses and Escape are handled
 * by `TTooltipTriggerPlugin`, and outside presses by `TDismissPlugin`. The
 * template only lays out what the core and plugins provide.
 */
export function useSetupTooltip(props: TooltipProps, { emit }: Pick<SetupContext, 'emit'>) {
	const adapter = createVueAdapterContext(TooltipDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	// The template spreads the `dismiss_ownerAttribute` output onto the panel.
	return useAdapter(adapter, props, emit)
}

export default {
	name: '_Tooltip',
	extends: BaseTooltip,
	expose: useExpose(),
	setup(props: TooltipProps, context: SetupContext) {
		return useSetupTooltip(props, context)
	},
}
