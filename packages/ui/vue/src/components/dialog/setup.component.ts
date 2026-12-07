import { DialogDescriptor } from '@soxa-ui/setup'
import {
	exposeRoot,
	extendBinding,
	useAdapter,
	useExpose,
	roleIcon,
	createVueAdapterContext,
	type SetupContext,
} from '../../adapter'
import BaseDialog, { type DialogProps } from './base.component'

/**
 * No logic lives here: outside presses are handled by `TDismissPlugin`, focus,
 * Tab and Escape by `TModalFocusPlugin`, the inert background by
 * `THideOutsidePlugin`, scroll locking by `TScrollLockPlugin`, and the layer
 * and size styles by `TDialogLayoutPlugin`. The template only lays out what the
 * core and plugins provide.
 */
export function useSetupDialog(
	props: DialogProps,
	{ emit, expose }: Pick<SetupContext, 'emit' | 'expose'>,
) {
	const adapter = createVueAdapterContext(DialogDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	// The template applies `layout_styles`, `layout_backdropStyles` and
	// `dismiss_ownerAttribute` to the panel and backdrop.
	const binding = useAdapter(adapter, props, emit)

	// The template root is a teleport, so consumers receive the panel rather than its anchor.
	exposeRoot(expose, binding.rootElement)

	return extendBinding(binding, {
		/**
		 * The header buttons close the instance or toggle `maximized`. Focus
		 * restoration belongs to the plugin, not to the markup.
		 */
		dialog: adapter.instance,
		closeIconTag: roleIcon('close'),
		maximizeIconTag: roleIcon('arrowsOutward'),
		restoreIconTag: roleIcon('arrowsInward'),
	})
}

export default {
	name: '_Dialog',
	extends: BaseDialog,
	expose: useExpose(),
	setup(props: DialogProps, context: SetupContext) {
		return useSetupDialog(props, context)
	},
}
