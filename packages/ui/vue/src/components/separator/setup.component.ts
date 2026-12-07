import { SeparatorDescriptor } from '@soxa-ui/setup'
import { useAdapter, useExpose, createVueAdapterContext, type SetupContext } from '../../adapter'
import BaseSeparator, { type SeparatorProps } from './base.component'

export function useSetupSeparator(props: SeparatorProps, { emit }: Pick<SetupContext, 'emit'>) {
	const adapter = createVueAdapterContext(SeparatorDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	return useAdapter(adapter, props, emit)
}

export default {
	name: '_Separator',
	extends: BaseSeparator,
	expose: useExpose(),
	setup(props: SeparatorProps, context: SetupContext) {
		return useSetupSeparator(props, context)
	},
}
