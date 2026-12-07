import { LabelDescriptor } from '@soxa-ui/setup'
import { useAdapter, useExpose, createVueAdapterContext, type SetupContext } from '../../adapter'
import BaseLabel, { type LabelProps } from './base.component'

export function useSetupLabel(props: LabelProps, { emit }: Pick<SetupContext, 'emit'>) {
	const adapter = createVueAdapterContext(LabelDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	return useAdapter(adapter, props, emit)
}

export default {
	name: '_Label',
	extends: BaseLabel,
	expose: useExpose(),
	setup(props: LabelProps, context: SetupContext) {
		return useSetupLabel(props, context)
	},
}
