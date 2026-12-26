import type { TSliderCollectionFacade } from '@soxa-ui/core'
import {
	installCollectionAdapterExtensions,
	TFieldControlExtension,
	type ICollectionAdapterSetupOptions,
	SliderCollectionDescriptor,
	SliderDescriptor,
	TCollectionExtension,
} from '@soxa-ui/setup'
import {
	createVueAdapterContext,
	joinBindings,
	useAdapter,
	useCollectionAdapter,
	useExpose,
	VueElevatorFactory,
	type SetupContext,
} from '../../adapter'
import BaseSlider, { type SliderProps } from './base.component'

export function useSetupSlider(
	props: SliderProps,
	{ emit }: Pick<SetupContext, 'emit'>,
	options?: ICollectionAdapterSetupOptions<TSliderCollectionFacade>,
) {
	const adapter = createVueAdapterContext(SliderDescriptor(), { ctrl: props.ctrl, props }).use(
		TFieldControlExtension,
		{ elevator: VueElevatorFactory },
	)
	const collectionAdapter = createVueAdapterContext(
		SliderCollectionDescriptor(),
		{ props, options: { owner: adapter.instance, engine: props.engine } },
		{ bundle: adapter.bundle },
	).use(TCollectionExtension, { elevator: VueElevatorFactory })

	installCollectionAdapterExtensions(collectionAdapter, VueElevatorFactory, options)

	const collectionBinding = useCollectionAdapter(collectionAdapter, props, emit)
	const ownerBinding = useAdapter(adapter, props, emit)

	return joinBindings(ownerBinding, collectionBinding)
}

export default {
	name: '_Slider',
	extends: BaseSlider,
	expose: useExpose(),
	setup(props: SliderProps, context: SetupContext) {
		return useSetupSlider(props, context)
	},
}
