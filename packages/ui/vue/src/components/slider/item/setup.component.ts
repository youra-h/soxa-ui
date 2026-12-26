import {
	SliderCollectionItemDescriptor,
	SliderItemDescriptor,
	TCollectionItemExtension,
} from '@soxa-ui/setup'
import {
	createVueAdapterContext,
	useServerPluginMount,
	joinBindings,
	useAdapter,
	useCollectionAdapter,
	useExpose,
	VueElevatorFactory,
	type SetupContext,
} from '../../../adapter'
import BaseSliderItem, { type SliderItemProps } from './base.component'

export function useSetupSliderItem(props: SliderItemProps, { emit }: Pick<SetupContext, 'emit'>) {
	const adapter = createVueAdapterContext(SliderItemDescriptor(), {
		ctrl: props.ctrl,
		pluginMount: useServerPluginMount(),
		props,
	})
	const item = createVueAdapterContext(
		SliderCollectionItemDescriptor(),
		{ props },
		{ bundle: adapter.bundle },
	).use(TCollectionItemExtension, { adapter, elevator: VueElevatorFactory })

	const itemBinding = useCollectionAdapter(item, props, emit)
	const ownerBinding = useAdapter(adapter, props, emit)

	return joinBindings(ownerBinding, itemBinding)
}

export default {
	name: '_SliderItem',
	extends: BaseSliderItem,
	expose: useExpose(),
	setup(props: SliderItemProps, context: SetupContext) {
		return useSetupSliderItem(props, context)
	},
}
