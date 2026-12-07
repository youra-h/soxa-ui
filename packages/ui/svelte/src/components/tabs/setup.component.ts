import type { TTabsCollectionFacade } from '@soxa-ui/core'
import {
	TCollectionExtension,
	TDragAndDropCollectionExtension,
	TabsCollectionDescriptor,
	TabsDescriptor,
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
import type { TabsProps } from './base.component'

export type TTabsBinding = Pick<
	ReturnType<typeof setupTabs>,
	'state' | 'forwardProps' | 'attachElement'
>

export function setupTabs(
	getProps: () => TabsProps,
	mountId: string,
	receive: TRootReceiver,
	options?: ICollectionAdapterSetupOptions<TTabsCollectionFacade>,
) {
	const elevator = useElevator()
	const props = getProps()

	const adapter = createSvelteAdapterContext(TabsDescriptor(), {
		ctrl: props.ctrl,
		props,
		mountId,
	})

	const collectionAdapter = createSvelteAdapterContext(
		TabsCollectionDescriptor(),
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
