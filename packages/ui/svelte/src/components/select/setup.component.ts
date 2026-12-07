import type { TSelectCollectionFacade } from '@soxa-ui/core'
import {
	SelectCollectionDescriptor,
	SelectDescriptor,
	TCollectionExtension,
	TFieldControlExtension,
	TVirtualCollectionExtension,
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
import type { SelectProps } from './base.component'

export type TSelectBinding = Pick<
	ReturnType<typeof setupSelect>,
	'state' | 'ctrl' | 'forwardProps' | 'attachElement' | 'rootElement'
>

export function setupSelect(
	getProps: () => SelectProps,
	mountId: string,
	receive: TRootReceiver,
	options?: ICollectionAdapterSetupOptions<TSelectCollectionFacade>,
) {
	const elevator = useElevator()
	const props = getProps()
	const adapter = createSvelteAdapterContext(SelectDescriptor(), {
		ctrl: props.ctrl,
		props,
		mountId,
	}).use(TFieldControlExtension, { elevator })

	const collectionAdapter = createSvelteAdapterContext(
		SelectCollectionDescriptor(),
		{
			props,
			mountId,
			options: { owner: adapter.instance, engine: props.engine },
		},
		{ bundle: adapter.bundle },
	)
		.use(TCollectionExtension, { elevator })
		.use(TVirtualCollectionExtension, { elevator })

	installCollectionAdapterExtensions(collectionAdapter, elevator, options)

	const collectionBinding = useCollectionAdapter(collectionAdapter, getProps)
	const owner = useAdapter(adapter, getProps, receive)

	return joinBindings(owner, collectionBinding)
}
