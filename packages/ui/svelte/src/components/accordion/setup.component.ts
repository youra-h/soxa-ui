import type { TAccordionCollectionFacade } from '@soxa-ui/core'
import {
	AccordionCollectionDescriptor,
	AccordionDescriptor,
	TCollectionExtension,
	TDragAndDropCollectionExtension,
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
} from '@soxa-ui/setup'
import {
	createSvelteAdapterContext,
	joinBindings,
	useAdapter,
	useCollectionAdapter,
	useElevator,
	type TRootReceiver,
} from '../../adapter'
import type { AccordionProps } from './base.component'

export type TAccordionBinding = Pick<
	ReturnType<typeof setupAccordion>,
	'state' | 'forwardProps' | 'attachElement'
>

export function setupAccordion(
	getProps: () => AccordionProps,
	mountId: string,
	receive: TRootReceiver,
	options?: ICollectionAdapterSetupOptions<TAccordionCollectionFacade>,
) {
	const elevator = useElevator()
	const props = getProps()
	const adapter = createSvelteAdapterContext(AccordionDescriptor(), {
		ctrl: props.ctrl,
		props,
		mountId,
	})

	const collectionAdapter = createSvelteAdapterContext(
		AccordionCollectionDescriptor(),
		{
			props,
			mountId,
			options: { owner: adapter.instance, engine: props.engine },
		},
		{ bundle: adapter.bundle },
	)
		.use(TCollectionExtension, { elevator })
		.use(TDragAndDropCollectionExtension, { elevator })

	installCollectionAdapterExtensions(collectionAdapter, elevator, options)

	const collectionBinding = useCollectionAdapter(collectionAdapter, getProps)
	const owner = useAdapter(adapter, getProps, receive)

	return joinBindings(owner, collectionBinding)
}
