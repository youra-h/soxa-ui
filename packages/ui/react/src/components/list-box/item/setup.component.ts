import {
	ListBoxCollectionItemDescriptor,
	ListBoxItemDescriptor,
	TCollectionItemExtension,
} from '@soxa-ui/setup'
import {
	controllerOptions,
	useAdapter,
	useAdapterContext,
	useClickAction,
	useCollectionAdapter,
} from '../../../adapter'
import type { ListBoxItemProps } from './base.component'

export function useSetupListBoxItem(props: ListBoxItemProps) {
	const {
		contexts: [adapter, item],
	} = useAdapterContext((create, elevator) => {
		const adapter = create(ListBoxItemDescriptor(), controllerOptions(props))

		const item = create(
			ListBoxCollectionItemDescriptor(),
			{ props },
			{ bundle: adapter.bundle },
		).use(TCollectionItemExtension, { adapter, elevator })

		return [adapter, item] as const
	})

	const binding = {
		...useCollectionAdapter(useAdapter(adapter, props), item, props),
		context: item.instance.context,
	}
	const choose = useClickAction(() => binding.context?.adapters.list.choose())

	return { ...binding, choose }
}
