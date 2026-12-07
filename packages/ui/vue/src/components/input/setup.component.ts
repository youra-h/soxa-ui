import { InputDescriptor, TFieldControlExtension } from '@soxa-ui/setup'
import {
	useAdapter,
	extendBinding,
	useExpose,
	roleIcon,
	useSplitAttrs,
	VueElevatorFactory,
	createVueAdapterContext,
	type SetupContext,
} from '../../adapter'
import BaseInput, { type InputProps } from './base.component'

export function useSetupInput(props: InputProps, { emit }: Pick<SetupContext, 'emit'>) {
	// The Field owner supplies the error, id and part references through the elevator.
	const adapter = createVueAdapterContext(InputDescriptor(), {
		ctrl: props.ctrl,
		props,
	}).use(TFieldControlExtension, { elevator: VueElevatorFactory })

	return extendBinding(useAdapter(adapter, props, emit), {
		...useSplitAttrs(),
		clearIconTag: roleIcon('close'),
	})
}

export default {
	name: '_Input',
	inheritAttrs: false,
	extends: BaseInput,
	expose: useExpose(),
	setup(props: InputProps, context: SetupContext) {
		return useSetupInput(props, context)
	},
}
