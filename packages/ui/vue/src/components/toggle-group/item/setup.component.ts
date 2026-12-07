import {
	TCollectionItemExtension,
	ToggleGroupItemDescriptor,
	ToggleGroupCollectionItemDescriptor,
} from '@soxa-ui/setup'
import {
	useAdapter,
	joinBindings,
	useCollectionAdapter,
	useExpose,
	VueElevatorFactory,
	createVueAdapterContext,
	type SetupContext,
} from '../../../adapter'
import BaseToggleGroupItem, { type ToggleGroupItemProps } from './base.component'

export function useSetupToggleGroupItem(
	props: ToggleGroupItemProps,
	{ emit }: Pick<SetupContext, 'emit'>,
) {
	const adapter = createVueAdapterContext(ToggleGroupItemDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	const itemAdapter = createVueAdapterContext(
		ToggleGroupCollectionItemDescriptor(),
		{ props },
		{ bundle: adapter.bundle },
	).use(TCollectionItemExtension, { adapter, elevator: VueElevatorFactory })

	const itemBinding = useCollectionAdapter(itemAdapter, props, emit)
	const ownerBinding = useAdapter(adapter, props, emit)

	return joinBindings(ownerBinding, itemBinding)
}

export default {
	name: '_ToggleGroupItem',
	extends: BaseToggleGroupItem,
	expose: useExpose(),
	setup(props: ToggleGroupItemProps, context: SetupContext) {
		return useSetupToggleGroupItem(props, context)
	},
}
