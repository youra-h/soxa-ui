import type { TTagsCollectionFacade } from '@soxa-ui/core'
import {
	TCollectionExtension,
	TagsCollectionDescriptor,
	TagsDescriptor,
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
} from '@soxa-ui/setup'
import { useAdapter, useAdapterContext, useCollectionAdapter } from '../../adapter'
import type { TagsProps } from './base.component'

export function useSetupTags(
	props: TagsProps,
	options?: ICollectionAdapterSetupOptions<TTagsCollectionFacade>,
) {
	const {
		contexts: [adapter, collectionAdapter],
		layer,
	} = useAdapterContext((create, elevator) => {
		const adapter = create(TagsDescriptor(), { ctrl: props.ctrl, props })

		const collectionAdapter = create(
			TagsCollectionDescriptor(),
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
	}
}
