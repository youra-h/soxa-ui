import type { TTreeCollectionFacade } from '@soxa-ui/core'
import {
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
	TCollectionExtension,
	TVirtualCollectionExtension,
	TreeCollectionDescriptor,
	TreeDescriptor,
} from '@soxa-ui/setup'
import {
	createSvelteAdapterContext,
	joinBindings,
	useAdapter,
	useCollectionAdapter,
	useElevator,
	type TRootReceiver,
} from '../../adapter'
import type { TreeProps } from './base.component'

export type TTreeBinding = Pick<
	ReturnType<typeof setupTree>,
	'state' | 'forwardProps' | 'attachElement'
>

export function setupTree(
	getProps: () => TreeProps,
	mountId: string,
	receive: TRootReceiver,
	options?: ICollectionAdapterSetupOptions<TTreeCollectionFacade>,
) {
	const elevator = useElevator()
	const props = getProps()
	const adapter = createSvelteAdapterContext(TreeDescriptor(), {
		ctrl: props.ctrl,
		props,
		mountId,
	})
	const collectionAdapter = createSvelteAdapterContext(
		TreeCollectionDescriptor(),
		{ props, mountId, options: { owner: adapter.instance, engine: props.engine } },
		{ bundle: adapter.bundle },
	)
		.use(TCollectionExtension, { elevator })
		.use(TVirtualCollectionExtension, { elevator })

	installCollectionAdapterExtensions(collectionAdapter, elevator, options)

	const facade = useCollectionAdapter(collectionAdapter, getProps)

	return joinBindings(useAdapter(adapter, getProps, receive), facade)
}
