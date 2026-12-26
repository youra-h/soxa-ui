import type { TSliderCollectionFacade } from '@soxa-ui/core'
import {
	installCollectionAdapterExtensions,
	TFieldControlExtension,
	type ICollectionAdapterSetupOptions,
	TCollectionExtension,
	SliderCollectionDescriptor,
	SliderDescriptor,
} from '@soxa-ui/setup'
import { useAdapter, useAdapterContext, useCollectionAdapter } from '../../adapter'
import type { SliderProps } from './base.component'

export function useSetupSlider(
	props: SliderProps,
	options?: ICollectionAdapterSetupOptions<TSliderCollectionFacade>,
) {
	const {
		contexts: [adapter, collectionAdapter],
		layer,
	} = useAdapterContext((create, elevator) => {
		const adapter = create(SliderDescriptor(), { ctrl: props.ctrl, props }).use(
			TFieldControlExtension,
			{ elevator },
		)

		const collectionAdapter = create(
			SliderCollectionDescriptor(),
			{
				props,
				options: { owner: adapter.instance, engine: props.engine },
			},
			{ bundle: adapter.bundle },
		).use(TCollectionExtension, { elevator })

		installCollectionAdapterExtensions(collectionAdapter, elevator, options)

		return [adapter, collectionAdapter] as const
	})

	const binding = useCollectionAdapter(useAdapter(adapter, props), collectionAdapter, props)
	const preview = collectionAdapter.instance.preview()

	return { ...binding, state: preview ? { ...binding.state, ...preview } : binding.state, layer }
}
