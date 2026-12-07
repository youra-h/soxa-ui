import { SwitchDescriptor, TFieldControlExtension } from '@soxa-ui/setup'
import {
	useAdapter,
	extendBinding,
	useExpose,
	useSplitAttrs,
	VueElevatorFactory,
	createVueAdapterContext,
	type SetupContext,
} from '../../adapter'
import BaseSwitch, { type SwitchProps } from './base.component'

export function useSetupSwitch(props: SwitchProps, { emit }: Pick<SetupContext, 'emit'>) {
	// The Field owner supplies the error, id and part references through the elevator.
	const adapter = createVueAdapterContext(SwitchDescriptor(), {
		ctrl: props.ctrl,
		props,
	}).use(TFieldControlExtension, { elevator: VueElevatorFactory })

	return extendBinding(useAdapter(adapter, props, emit), useSplitAttrs())
}

export default {
	name: '_Switch',
	inheritAttrs: false,
	extends: BaseSwitch,
	expose: useExpose(),
	setup(props: SwitchProps, context: SetupContext) {
		return useSetupSwitch(props, context)
	},
}
