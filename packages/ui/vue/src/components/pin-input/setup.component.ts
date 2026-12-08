import { PinInputDescriptor, TFieldControlExtension } from '@soxa-ui/setup'
import {
	useAdapter,
	extendBinding,
	useExpose,
	useSplitAttrs,
	VueElevatorFactory,
	createVueAdapterContext,
	type SetupContext,
} from '../../adapter'
import BasePinInput, { type PinInputProps } from './base.component'

export function useSetupPinInput(props: PinInputProps, { emit }: Pick<SetupContext, 'emit'>) {
	const adapter = createVueAdapterContext(PinInputDescriptor(), { ctrl: props.ctrl, props }).use(
		TFieldControlExtension,
		{ elevator: VueElevatorFactory },
	)
	return extendBinding(useAdapter(adapter, props, emit), useSplitAttrs())
}

export default {
	name: '_PinInput',
	inheritAttrs: false,
	extends: BasePinInput,
	expose: useExpose(),
	setup: useSetupPinInput,
}
