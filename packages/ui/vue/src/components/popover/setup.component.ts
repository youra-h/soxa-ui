import { PopoverDescriptor } from '@soxa-ui/setup'
import {
	useAdapter,
	extendBinding,
	useExpose,
	roleIcon,
	createVueAdapterContext,
	type SetupContext,
} from '../../adapter'
import BasePopover, { type PopoverProps } from './base.component'

/**
 * No logic lives here: trigger presses are handled by `TPopoverPointerPlugin`,
 * outside press and focus by `TDismissPlugin`, focus, Escape and Tab by
 * `TPopoverFocusPlugin`, and gestures by `TSwipePlugin`. The template only
 * lays out what the core and plugins provide.
 */
export function useSetupPopover(props: PopoverProps, { emit }: Pick<SetupContext, 'emit'>) {
	const adapter = createVueAdapterContext(PopoverDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	// The template spreads the `dismiss_ownerAttribute` output onto the panel.
	return extendBinding(useAdapter(adapter, props, emit), {
		/**
		 * The close button only sets `open` to false on the instance. Focus
		 * restoration belongs to the plugin, not to the markup.
		 */
		popover: adapter.instance,
		closeIconTag: roleIcon('close'),
	})
}

export default {
	name: '_Popover',
	extends: BasePopover,
	expose: useExpose(),
	setup(props: PopoverProps, context: SetupContext) {
		return useSetupPopover(props, context)
	},
}
