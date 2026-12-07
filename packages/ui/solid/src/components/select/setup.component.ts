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
	createSolidAdapterContext,
	useAdapter,
	joinBindings,
	useCollectionAdapter,
	useElevator,
} from '../../adapter'
import type { SelectProps } from './base.component'

export function setupSelect(
	props: SelectProps,
	options?: ICollectionAdapterSetupOptions<TSelectCollectionFacade>,
) {
	const { elevator, layer } = useElevator()
	const adapter = createSolidAdapterContext(SelectDescriptor(), {
		ctrl: props.ctrl,
		props,
	}).use(TFieldControlExtension, { elevator })

	const collectionAdapter = createSolidAdapterContext(
		SelectCollectionDescriptor(),
		{
			props,
			options: { owner: adapter.instance, engine: props.engine },
		},
		{ bundle: adapter.bundle },
	)
		.use(TCollectionExtension, { elevator })
		.use(TVirtualCollectionExtension, { elevator })

	installCollectionAdapterExtensions(collectionAdapter, elevator, options)

	const collectionBinding = useCollectionAdapter(collectionAdapter, props)
	const owner = useAdapter(adapter, props)

	return {
		...joinBindings(owner, collectionBinding),
		field: adapter.instance.field,
		layer,
	}
}
