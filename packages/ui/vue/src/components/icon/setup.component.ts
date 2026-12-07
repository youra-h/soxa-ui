import { IconDescriptor } from '@soxa-ui/setup'
import { useAdapter, useExpose, createVueAdapterContext, type SetupContext } from '../../adapter'
import BaseIcon, { type IconProps } from './base.component'

export function useSetupIcon(props: IconProps, { emit }: Pick<SetupContext, 'emit'>) {
	const adapter = createVueAdapterContext(IconDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	// The template applies the `layout_styles` output to the root style.
	return useAdapter(adapter, props, emit)
}

export default {
	name: '_Icon',
	extends: BaseIcon,
	expose: useExpose(),
	setup(props: IconProps, context: SetupContext) {
		return useSetupIcon(props, context)
	},
}
