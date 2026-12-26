import {
	installCollectionAdapterExtensions,
	TFieldControlExtension,
	type ICollectionAdapterSetupOptions,
	TCollectionExtension,
	SliderCollectionDescriptor,
	SliderDescriptor,
} from '@soxa-ui/setup'
import type { ISlider, ISliderProps, TSliderCollectionFacade } from '@soxa-ui/core'
import {
	AngularElevatorFactory,
	createAngularAdapterContext,
	joinBindings,
	useAdapter,
	useCollectionAdapter,
} from '../../adapter'
import type { TBinding } from '../../adapter'

export function setupSlider(
	ctrl: ISlider | undefined,
	props: object,
	engine?: ISliderProps['engine'],
	options?: ICollectionAdapterSetupOptions<TSliderCollectionFacade>,
): TBinding<ISlider, TSliderCollectionFacade> {
	const adapter = createAngularAdapterContext(SliderDescriptor(), { ctrl, props })

	const collectionAdapter = createAngularAdapterContext(
		SliderCollectionDescriptor(),
		{ props, options: { owner: adapter.instance, engine: engine } },
		{ bundle: adapter.bundle },
	).use(TCollectionExtension, { elevator: AngularElevatorFactory })

	adapter.use(TFieldControlExtension, { elevator: AngularElevatorFactory })

	installCollectionAdapterExtensions(collectionAdapter, AngularElevatorFactory, options)

	const owner = useAdapter(adapter)

	return joinBindings(owner, useCollectionAdapter(collectionAdapter))
}
