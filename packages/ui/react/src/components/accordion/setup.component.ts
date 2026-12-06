import type { TAccordionCollectionFacade } from '@soxa-ui/core'
import {
	AccordionCollectionDescriptor,
	AccordionDescriptor,
	TCollectionExtension,
	TDragAndDropCollectionExtension,
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
} from '@soxa-ui/setup'
import { useAdapter, useAdapterContext, useCollectionAdapter } from '../../adapter'
import type { AccordionProps } from './base.component'

export function useSetupAccordion(
	props: AccordionProps,
	options?: ICollectionAdapterSetupOptions<TAccordionCollectionFacade>,
) {
	const {
		contexts: [adapter, collectionAdapter],
		layer,
	} = useAdapterContext((create, elevator) => {
		const adapter = create(AccordionDescriptor(), { ctrl: props.ctrl, props })

		const collectionAdapter = create(
			AccordionCollectionDescriptor(),
			{
				props,
				options: { owner: adapter.instance, engine: props.engine },
			},
			{ bundle: adapter.bundle },
		)
			.use(TCollectionExtension, { elevator })
			.use(TDragAndDropCollectionExtension, { elevator })

		installCollectionAdapterExtensions(collectionAdapter, elevator, options)

		return [adapter, collectionAdapter] as const
	})

	return {
		...useCollectionAdapter(useAdapter(adapter, props), collectionAdapter, props),
		layer,
	}
}
