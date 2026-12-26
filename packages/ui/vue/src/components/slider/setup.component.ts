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
	useServerPluginMount,
	collectionInputs,
	joinBindings,
	extendBinding,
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
	const inputs = collectionInputs(props)
	const adapter = createVueAdapterContext(SliderDescriptor(), {
		ctrl: props.ctrl,
		props,
		pluginMount: useServerPluginMount(),
	}).use(TFieldControlExtension, { elevator: VueElevatorFactory })
	const collectionAdapter = createVueAdapterContext(
		SliderCollectionDescriptor(),
		{ props: inputs, options: { owner: adapter.instance, engine: props.engine } },
		{ bundle: adapter.bundle },
	).use(TCollectionExtension, { elevator: VueElevatorFactory })

	installCollectionAdapterExtensions(collectionAdapter, VueElevatorFactory, options)

	const collectionBinding = useCollectionAdapter(collectionAdapter, inputs, emit)
	const ownerBinding = useAdapter(adapter, props, emit)

	const binding = joinBindings(ownerBinding, collectionBinding)
	const preview = collectionAdapter.instance.preview()

	return preview ? extendBinding(binding, preview) : binding
}

export default {
	name: '_Slider',
	extends: BaseSlider,
	expose: useExpose(),
	setup(props: SliderProps, context: SetupContext) {
		return useSetupSlider(props, context)
	},
}
