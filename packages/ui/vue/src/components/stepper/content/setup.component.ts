import { StepperContentDescriptor, TStepperContentExtension } from '@soxa-ui/setup'
import {
	createVueAdapterContext,
	useAdapter,
	useExpose,
	VueElevatorFactory,
	type SetupContext,
} from '../../../adapter'
import BaseStepperContent, { type StepperContentProps } from './base.component'

export function useSetupStepperContent(
	props: StepperContentProps,
	{ emit }: Pick<SetupContext, 'emit'>,
) {
	const adapter = createVueAdapterContext(StepperContentDescriptor(), {
		ctrl: props.ctrl,
		props,
	}).use(TStepperContentExtension, { elevator: VueElevatorFactory })

	return useAdapter(adapter, props, emit)
}

export default {
	name: '_StepperContent',
	extends: BaseStepperContent,
	expose: useExpose(),
	setup(props: StepperContentProps, context: SetupContext) {
		return useSetupStepperContent(props, context)
	},
}
