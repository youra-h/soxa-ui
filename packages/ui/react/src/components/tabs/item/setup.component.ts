import {
	TCollectionItemExtension,
	TabsCollectionItemDescriptor,
	TabsItemDescriptor,
} from '@soxa-ui/setup'
import {
	controllerOptions,
	useAdapter,
	useAdapterContext,
	useClickAction,
	useCollectionAdapter,
} from '../../../adapter'
import type { TabsItemProps } from './base.component'

export function useSetupTabsItem(props: TabsItemProps) {
	const {
		contexts: [adapter, item],
	} = useAdapterContext((create, elevator) => {
		const adapter = create(TabsItemDescriptor(), controllerOptions(props))

		const item = create(
			TabsCollectionItemDescriptor(),
			{ props },
			{ bundle: adapter.bundle },
		).use(TCollectionItemExtension, { adapter, elevator })

		return [adapter, item] as const
	})

	const binding = {
		...useCollectionAdapter(useAdapter(adapter, props), item, props),
		context: item.instance.context,
	}
	const activate = useClickAction(() => {
		if (binding.context) binding.context.adapters.activation.active = true
	})
	const close = useClickAction((event) => {
		// Stopped at the cross: the roots of the tab and the set would give `action:press`
		event.stopPropagation()
		binding.context?.adapters.tabs.close()
	})

	return { ...binding, activate, close }
}
