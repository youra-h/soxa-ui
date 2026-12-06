import { ButtonDescriptor } from '@soxa-ui/setup'
import { useAdapter, useExpose, createVueAdapterContext, type SetupContext } from '../../adapter'
import BaseButton, { type ButtonProps } from './base.component'

export function useSetupButton(props: ButtonProps, { emit }: Pick<SetupContext, 'emit'>) {
	const adapter = createVueAdapterContext(ButtonDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	return useAdapter(adapter, props, emit)
}

export default {
	name: '_Button',
	extends: BaseButton,
	expose: useExpose(),
	setup(props: ButtonProps, context: SetupContext) {
		return useSetupButton(props, context)
	},
}
