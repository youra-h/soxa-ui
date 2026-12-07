import type { TTagsCollectionFacade } from '@soxa-ui/core'
import {
	TCollectionExtension,
	TagsCollectionDescriptor,
	TagsDescriptor,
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
import type { TagsProps } from './base.component'

export type TTagsBinding = Pick<
	ReturnType<typeof setupTags>,
	'state' | 'forwardProps' | 'attachElement'
>

export function setupTags(
	getProps: () => TagsProps,
	mountId: string,
	receive: TRootReceiver,
	options?: ICollectionAdapterSetupOptions<TTagsCollectionFacade>,
) {
	const elevator = useElevator()
	const props = getProps()

	const adapter = createSvelteAdapterContext(TagsDescriptor(), {
		ctrl: props.ctrl,
		props,
		mountId,
	})

	const collectionAdapter = createSvelteAdapterContext(
		TagsCollectionDescriptor(),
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
