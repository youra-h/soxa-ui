import {
	TCollectionItemExtension,
	SliderCollectionItemDescriptor,
	SliderItemDescriptor,
} from '@soxa-ui/setup'
import type { ISliderItem, TSliderItemCollectionFacade } from '@soxa-ui/core'
import {
	AngularElevatorFactory,
	createAngularAdapterContext,
	joinBindings,
	useAdapter,
	useCollectionAdapter,
} from '../../../adapter'
import type { TBinding } from '../../../adapter'

export function setupSliderItem(
	ctrl: ISliderItem | undefined,
	props: object,
): TBinding<ISliderItem, TSliderItemCollectionFacade> {
	const adapter = createAngularAdapterContext(SliderItemDescriptor(), { ctrl, props })

	const item = createAngularAdapterContext(
		SliderCollectionItemDescriptor(),
		{ props },
		{ bundle: adapter.bundle },
	).use(TCollectionItemExtension, { adapter, elevator: AngularElevatorFactory })

	const owner = useAdapter(adapter)

	return joinBindings(owner, useCollectionAdapter(item))
}
