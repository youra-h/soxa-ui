import { CheckBoxDescriptor, TFieldControlExtension } from '@soxa-ui/setup'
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
import BaseCheckBox, { type CheckBoxProps } from './base.component'

export function useSetupCheckBox(props: CheckBoxProps, { emit }: Pick<SetupContext, 'emit'>) {
	// The Field owner supplies the error, id and part references through the elevator.
	const adapter = createVueAdapterContext(CheckBoxDescriptor(), {
		ctrl: props.ctrl,
		props,
	}).use(TFieldControlExtension, { elevator: VueElevatorFactory })

	return extendBinding(useAdapter(adapter, props, emit), {
		defaultIconTag: roleIcon('check'),
		defaultIndeterminateIconTag: roleIcon('checkIndeterminate'),
		...useSplitAttrs(),
	})
}

export default {
	name: '_CheckBox',
	inheritAttrs: false,
	extends: BaseCheckBox,
	expose: useExpose(),
	setup(props: CheckBoxProps, context: SetupContext) {
		return useSetupCheckBox(props, context)
	},
}
