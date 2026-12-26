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
		// React applies the full inputs after commit. Seeding a shared controller here would
		// change the currently displayed slider even if this render suspends.
		const adapter = create(SliderDescriptor(), {
			ctrl: props.ctrl,
			props: props.ctrl
				? {
						initial: props.initial,
						items: props.items,
						engine: props.engine,
						embedded: props.embedded,
						pluginProps: props.pluginProps,
					}
				: props,
		})

		const collectionAdapter = create(
			SliderCollectionDescriptor(),
			{
				props,
				options: {
					owner: adapter.instance,
					engine: props.engine,
					deferredInputs: props.ctrl ? props : undefined,
				},
			},
			{ bundle: adapter.bundle },
		).use(TCollectionExtension, { elevator })

		adapter.use(TFieldControlExtension, { elevator })

		installCollectionAdapterExtensions(collectionAdapter, elevator, options)

		return [adapter, collectionAdapter] as const
	})

	const binding = useCollectionAdapter(useAdapter(adapter, props), collectionAdapter, props)

	return { ...binding, layer }
}
