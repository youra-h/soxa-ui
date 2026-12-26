import type { TSliderCollectionFacade } from '@soxa-ui/core'
import {
	installCollectionAdapterExtensions,
	TFieldControlExtension,
	type ICollectionAdapterSetupOptions,
	TCollectionExtension,
	SliderCollectionDescriptor,
	SliderDescriptor,
} from '@soxa-ui/setup'
import {
	createSolidAdapterContext,
	useAdapter,
	joinBindings,
	useCollectionAdapter,
	useElevator,
} from '../../adapter'
import type { SliderProps } from './base.component'

export function setupSlider(
	props: SliderProps,
	options?: ICollectionAdapterSetupOptions<TSliderCollectionFacade>,
) {
	const { elevator, layer } = useElevator()
	const adapter = createSolidAdapterContext(SliderDescriptor(), { ctrl: props.ctrl, props })

	const collectionAdapter = createSolidAdapterContext(
		SliderCollectionDescriptor(),
		{
			props,
			options: { owner: adapter.instance, engine: props.engine },
		},
		{ bundle: adapter.bundle },
	).use(TCollectionExtension, { elevator })

	adapter.use(TFieldControlExtension, { elevator })

	installCollectionAdapterExtensions(collectionAdapter, elevator, options)

	const collectionBinding = useCollectionAdapter(collectionAdapter, props)
	const owner = useAdapter(adapter, props)

	return {
		...joinBindings(owner, collectionBinding),
		layer,
	}
}
