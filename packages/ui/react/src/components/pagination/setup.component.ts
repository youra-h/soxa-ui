import type { TPaginationCollectionFacade } from '@soxa-ui/core'
import {
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
	PaginationCollectionDescriptor,
	PaginationDescriptor,
	TCollectionExtension,
} from '@soxa-ui/setup'
import { useAdapter, useAdapterContext, useClickAction, useCollectionAdapter } from '../../adapter'
import type { PaginationProps } from './base.component'

export function useSetupPagination(
	props: PaginationProps,
	options?: ICollectionAdapterSetupOptions<TPaginationCollectionFacade>,
) {
	const {
		contexts: [adapter, collectionAdapter],
		layer,
	} = useAdapterContext((create, elevator) => {
		const adapter = create(PaginationDescriptor(), { ctrl: props.ctrl, props })

		const collectionAdapter = create(
			PaginationCollectionDescriptor(),
			{
				props,
				options: { owner: adapter.instance, engine: props.engine },
			},
			{ bundle: adapter.bundle },
		).use(TCollectionExtension, { elevator })

		installCollectionAdapterExtensions(collectionAdapter, elevator, options)

		return [adapter, collectionAdapter] as const
	})

	const owner = useAdapter(adapter, props)
	const binding = useCollectionAdapter(owner, collectionAdapter, props)
	const prev = useClickAction(() => owner.ctrl.prev())
	const next = useClickAction(() => owner.ctrl.next())

	return { ...binding, layer, prev, next }
}
