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
	createSvelteAdapterContext,
	joinBindings,
	useAdapter,
	useCollectionAdapter,
	useElevator,
	type TRootReceiver,
} from '../../adapter'
import type { SliderProps } from './base.component'

export type TSliderBinding = Pick<
	ReturnType<typeof setupSlider>,
	'state' | 'forwardProps' | 'attachElement'
>

export function setupSlider(
	getProps: () => SliderProps,
	mountId: string,
	receive: TRootReceiver,
	options?: ICollectionAdapterSetupOptions<TSliderCollectionFacade>,
) {
	const elevator = useElevator()
	const props = getProps()

	const adapter = createSvelteAdapterContext(SliderDescriptor(), {
		ctrl: props.ctrl,
		props,
		mountId,
	})

	const collectionAdapter = createSvelteAdapterContext(
		SliderCollectionDescriptor(),
		{
			props,
			mountId,
			options: { owner: adapter.instance, engine: props.engine },
		},
		{ bundle: adapter.bundle },
	).use(TCollectionExtension, { elevator })

	adapter.use(TFieldControlExtension, { elevator })

	installCollectionAdapterExtensions(collectionAdapter, elevator, options)

	const collectionBinding = useCollectionAdapter(collectionAdapter, getProps)
	const owner = useAdapter(adapter, getProps, receive)

	return joinBindings(owner, collectionBinding)
}
