import {
	TCollectionItemExtension,
	SliderCollectionItemDescriptor,
	SliderItemDescriptor,
} from '@soxa-ui/setup'
import {
	createSolidAdapterContext,
	useAdapter,
	joinBindings,
	useCollectionAdapter,
	useElevator,
} from '../../../adapter'
import type { SliderItemProps } from './base.component'

export function setupSliderItem(props: SliderItemProps) {
	const { elevator } = useElevator()
	const adapter = createSolidAdapterContext(SliderItemDescriptor(), { ctrl: props.ctrl, props })

	const item = createSolidAdapterContext(
		SliderCollectionItemDescriptor(),
		{ props },
		{ bundle: adapter.bundle },
	).use(TCollectionItemExtension, { adapter, elevator })

	const itemBinding = useCollectionAdapter(item, props)
	const owner = useAdapter(adapter, props)

	return joinBindings(owner, itemBinding)
}
