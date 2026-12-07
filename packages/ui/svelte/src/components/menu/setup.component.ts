import type { TMenuCollectionFacade } from '@soxa-ui/core'
import {
	MenuCollectionDescriptor,
	MenuDescriptor,
	TCollectionExtension,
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
import type { MenuProps } from './base.component'

export type TMenuBinding = Pick<
	ReturnType<typeof setupMenu>,
	'state' | 'forwardProps' | 'attachElement' | 'rootElement'
>

export function setupMenu(
	getProps: () => MenuProps,
	mountId: string,
	receive: TRootReceiver,
	options?: ICollectionAdapterSetupOptions<TMenuCollectionFacade>,
) {
	const elevator = useElevator()
	const props = getProps()
	const adapter = createSvelteAdapterContext(MenuDescriptor(), {
		ctrl: props.ctrl,
		props,
		mountId,
	})

	const collectionAdapter = createSvelteAdapterContext(
		MenuCollectionDescriptor(),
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

	return joinBindings(owner, collectionBinding)
}
