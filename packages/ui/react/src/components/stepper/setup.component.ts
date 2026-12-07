import type { TStepperCollectionFacade } from '@soxa-ui/core'
import {
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
	TCollectionExtension,
	StepperCollectionDescriptor,
	StepperDescriptor,
} from '@soxa-ui/setup'
import { useAdapter, useAdapterContext, useCollectionAdapter } from '../../adapter'
import type { StepperProps } from './base.component'

export function useSetupStepper(
	props: StepperProps,
	options?: ICollectionAdapterSetupOptions<TStepperCollectionFacade>,
) {
	const {
		contexts: [adapter, collectionAdapter],
		layer,
	} = useAdapterContext((create, elevator) => {
		const adapter = create(StepperDescriptor(), { ctrl: props.ctrl, props })

		const collectionAdapter = create(
			StepperCollectionDescriptor(),
			{
				props,
				options: { owner: adapter.instance, engine: props.engine },
			},
			{ bundle: adapter.bundle },
		).use(TCollectionExtension, { elevator })

		installCollectionAdapterExtensions(collectionAdapter, elevator, options)

		return [adapter, collectionAdapter] as const
	})

	return {
		...useCollectionAdapter(useAdapter(adapter, props), collectionAdapter, props),
		layer,
		next: collectionAdapter.instance.next,
		previous: collectionAdapter.instance.previous,
	}
}
