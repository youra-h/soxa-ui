import type { TTagsCollectionFacade } from '@soxa-ui/core'
import {
	TCollectionExtension,
	TagsDescriptor,
	TagsCollectionDescriptor,
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
} from '@soxa-ui/setup'
import {
	useAdapter,
	joinBindings,
	useExpose,
	useCollectionAdapter,
	VueElevatorFactory,
	createVueAdapterContext,
	type SetupContext,
} from '../../adapter'
import BaseTags, { type TagsProps } from './base.component'

export function useSetupTags(
	props: TagsProps,
	{ emit }: Pick<SetupContext, 'emit'>,
	options?: ICollectionAdapterSetupOptions<TTagsCollectionFacade>,
) {
	const adapter = createVueAdapterContext(TagsDescriptor(), { ctrl: props.ctrl, props })

	const collectionAdapter = createVueAdapterContext(
		TagsCollectionDescriptor(),
		{
			props,
			// Готовая коллекция снаружи. Дали — фасад работает на ней и своей
			// не создаёт, лишь доложит недостающие расширения в неё же.
			// Не дали — соберёт свою. Развилка в `completeEngine`
			options: { owner: adapter.instance, engine: props.engine },
		},
		{ bundle: adapter.bundle },
	).use(TCollectionExtension, { elevator: VueElevatorFactory })

	installCollectionAdapterExtensions(collectionAdapter, VueElevatorFactory, options)

	const refsCollection = useCollectionAdapter(collectionAdapter, props, emit)
	const refs = useAdapter(adapter, props, emit)

	return joinBindings(refs, refsCollection)
}

export default {
	name: '_Tags',
	extends: BaseTags,
	expose: useExpose(),
	setup(props: TagsProps, context: SetupContext) {
		return useSetupTags(props, context)
	},
}
