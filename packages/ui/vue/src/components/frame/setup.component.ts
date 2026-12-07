import { FrameDescriptor } from '@soxa-ui/setup'
import {
	exposeRoot,
	useAdapter,
	useExpose,
	createVueAdapterContext,
	type SetupContext,
} from '../../adapter'
import BaseFrame, { type FrameProps } from './base.component'

export function useSetupFrame(
	props: FrameProps,
	{ emit, expose }: Pick<SetupContext, 'emit' | 'expose'>,
) {
	const adapter = createVueAdapterContext(FrameDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	// The `layout_styles` output is applied to the root by the template.
	const binding = useAdapter(adapter, props, emit)

	// The template root is a teleport, so consumers receive the panel rather than its anchor.
	exposeRoot(expose, binding.rootElement)

	return binding
}

export default {
	name: '_Frame',
	extends: BaseFrame,
	expose: useExpose(),
	setup(props: FrameProps, context: SetupContext) {
		return useSetupFrame(props, context)
	},
}
