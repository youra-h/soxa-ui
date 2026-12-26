import {
	TCollectionItemExtension,
	SliderCollectionItemDescriptor,
	SliderItemDescriptor,
} from '@soxa-ui/setup'
import { useAdapter, useAdapterContext, useCollectionAdapter } from '../../../adapter'
import type { SliderItemProps } from './base.component'

export function useSetupSliderItem(props: SliderItemProps) {
	const {
		contexts: [adapter, item],
	} = useAdapterContext((create, elevator) => {
		const adapter = create(SliderItemDescriptor(), { ctrl: props.ctrl, props })

		const item = create(
			SliderCollectionItemDescriptor(),
			{ props },
			{ bundle: adapter.bundle },
		).use(TCollectionItemExtension, { adapter, elevator })

		return [adapter, item] as const
	})

	return useCollectionAdapter(useAdapter(adapter, props), item, props)
}
