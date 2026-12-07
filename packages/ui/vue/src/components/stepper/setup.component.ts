import type { TStepperCollectionFacade } from '@soxa-ui/core'
import {
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
	StepperCollectionDescriptor,
	StepperDescriptor,
	TCollectionExtension,
} from '@soxa-ui/setup'
import {
	createVueAdapterContext,
	extendBinding,
	joinBindings,
	useAdapter,
	useCollectionAdapter,
	useExpose,
	VueElevatorFactory,
	type SetupContext,
} from '../../adapter'
import BaseStepper, { type StepperProps } from './base.component'

export function useSetupStepper(
	props: StepperProps,
	{ emit }: Pick<SetupContext, 'emit'>,
	options?: ICollectionAdapterSetupOptions<TStepperCollectionFacade>,
) {
	const adapter = createVueAdapterContext(StepperDescriptor(), { ctrl: props.ctrl, props })
	const collectionAdapter = createVueAdapterContext(
		StepperCollectionDescriptor(),
		{ props, options: { owner: adapter.instance, engine: props.engine } },
		{ bundle: adapter.bundle },
	).use(TCollectionExtension, { elevator: VueElevatorFactory })

	installCollectionAdapterExtensions(collectionAdapter, VueElevatorFactory, options)

	const collectionBinding = useCollectionAdapter(collectionAdapter, props, emit)
	const ownerBinding = useAdapter(adapter, props, emit)

	return extendBinding(joinBindings(ownerBinding, collectionBinding), {
		next: collectionAdapter.instance.next,
		previous: collectionAdapter.instance.previous,
	})
}

export default {
	name: '_Stepper',
	extends: BaseStepper,
	expose: useExpose(),
	setup(props: StepperProps, context: SetupContext) {
		return useSetupStepper(props, context)
	},
}
