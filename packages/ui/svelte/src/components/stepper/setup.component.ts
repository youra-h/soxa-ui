import type { TStepperCollectionFacade } from '@soxa-ui/core'
import {
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
	TCollectionExtension,
	StepperCollectionDescriptor,
	StepperDescriptor,
} from '@soxa-ui/setup'
import {
	createSvelteAdapterContext,
	joinBindings,
	useAdapter,
	useCollectionAdapter,
	useElevator,
	type TRootReceiver,
} from '../../adapter'
import type { StepperProps } from './base.component'

export type TStepperBinding = Pick<
	ReturnType<typeof setupStepper>,
	'state' | 'forwardProps' | 'attachElement' | 'next' | 'previous'
>

export function setupStepper(
	getProps: () => StepperProps,
	mountId: string,
	receive: TRootReceiver,
	options?: ICollectionAdapterSetupOptions<TStepperCollectionFacade>,
) {
	const elevator = useElevator()
	const props = getProps()

	const adapter = createSvelteAdapterContext(StepperDescriptor(), {
		ctrl: props.ctrl,
		props,
		mountId,
	})

	const collectionAdapter = createSvelteAdapterContext(
		StepperCollectionDescriptor(),
		{
			props,
			mountId,
			options: { owner: adapter.instance, engine: props.engine },
		},
		{ bundle: adapter.bundle },
	).use(TCollectionExtension, { elevator })

	installCollectionAdapterExtensions(collectionAdapter, elevator, options)

	const collectionBinding = useCollectionAdapter(collectionAdapter, getProps)
	const owner = useAdapter(adapter, getProps, receive)

	return Object.assign(joinBindings(owner, collectionBinding), {
		next: collectionAdapter.instance.next,
		previous: collectionAdapter.instance.previous,
	})
}
