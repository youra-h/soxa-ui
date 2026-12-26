import {
	installCollectionAdapterExtensions,
	TFieldControlExtension,
	type ICollectionAdapterSetupOptions,
	TCollectionExtension,
	SliderCollectionDescriptor,
	SliderDescriptor,
} from '@soxa-ui/setup'
import type { ISlider, TSliderCollectionFacade } from '@soxa-ui/core'
import {
	createWebcAdapterContext,
	joinBindings,
	useAdapter,
	useCollectionAdapter,
} from '../../adapter'
import type { TBinding, TUpdateListener } from '../../adapter'
import { createWebcElevator } from '../../adapter/elevator/factory'

export function setupSlider(
	host: HTMLElement,
	ctrl: ISlider | undefined,
	props: Record<string, unknown>,
	onUpdate: TUpdateListener,
	options?: ICollectionAdapterSetupOptions<TSliderCollectionFacade>,
): TBinding<ISlider, TSliderCollectionFacade> {
	const elevator = createWebcElevator(host)
	const adapter = createWebcAdapterContext(host, SliderDescriptor(), { ctrl, props }).use(
		TFieldControlExtension,
		{ elevator },
	)

	const collectionAdapter = createWebcAdapterContext(
		host,
		SliderCollectionDescriptor(),
		{ props, options: { owner: adapter.instance, engine: props['engine'] } },
		{ bundle: adapter.bundle },
	).use(TCollectionExtension, { elevator })

	installCollectionAdapterExtensions(collectionAdapter, elevator, options)

	const facade = useCollectionAdapter(collectionAdapter, host, onUpdate)
	const owner = useAdapter(adapter, host, onUpdate)

	return joinBindings(owner, facade)
}
