import { DrawerDescriptor } from '@soxa-ui/setup'
import {
	exposeRoot,
	extendBinding,
	useAdapter,
	useExpose,
	roleIcon,
	createVueAdapterContext,
	type SetupContext,
} from '../../adapter'
import BaseDrawer, { type DrawerProps } from './base.component'

/**
 * No logic lives here: outside presses are handled by `TDismissPlugin`, focus,
 * Tab and Escape by `TModalFocusPlugin`, the inert background by
 * `THideOutsidePlugin`, scroll locking by `TScrollLockPlugin`, gestures by
 * `TSwipePlugin`, and the layer and size styles by `TDrawerLayoutPlugin`. The
 * template only lays out what the core and plugins provide.
 */
export function useSetupDrawer(
	props: DrawerProps,
	{ emit, expose }: Pick<SetupContext, 'emit' | 'expose'>,
) {
	const adapter = createVueAdapterContext(DrawerDescriptor(), {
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
		 * The close button asks the instance to close. Focus restoration belongs
		 * to the plugin, not to the markup.
		 */
		drawer: adapter.instance,
		closeIconTag: roleIcon('close'),
	})
}

export default {
	name: '_Drawer',
	extends: BaseDrawer,
	expose: useExpose(),
	setup(props: DrawerProps, context: SetupContext) {
		return useSetupDrawer(props, context)
	},
}
