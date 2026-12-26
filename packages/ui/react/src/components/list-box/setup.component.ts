import type { TListBoxCollectionFacade } from '@soxa-ui/core'
import {
	ListBoxCollectionDescriptor,
	ListBoxDescriptor,
	TCollectionExtension,
	TDragAndDropCollectionExtension,
	TVirtualCollectionExtension,
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
} from '@soxa-ui/setup'
import {
	controllerOptions,
	useAdapter,
	useAdapterContext,
	useCollectionAdapter,
} from '../../adapter'
import type { ListBoxProps } from './base.component'

export function useSetupListBox(
	props: ListBoxProps,
	options?: ICollectionAdapterSetupOptions<TListBoxCollectionFacade>,
) {
	const {
		contexts: [adapter, collectionAdapter],
		layer,
	} = useAdapterContext((create, elevator) => {
		const adapter = create(ListBoxDescriptor(), controllerOptions(props))

		const collectionAdapter = create(
			ListBoxCollectionDescriptor(),
			{
				props,
				options: { owner: adapter.instance, engine: props.engine },
			},
			{ bundle: adapter.bundle },
		)
			.use(TCollectionExtension, { elevator })
			.use(TDragAndDropCollectionExtension, { elevator })
			.use(TVirtualCollectionExtension, { elevator })

		installCollectionAdapterExtensions(collectionAdapter, elevator, options)

		return [adapter, collectionAdapter] as const
	})

	return {
		...useCollectionAdapter(useAdapter(adapter, props), collectionAdapter, props),
		layer,
	}
}
