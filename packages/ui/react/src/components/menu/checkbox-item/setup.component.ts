import {
	MenuCheckboxItemDescriptor,
	MenuCollectionCheckboxItemDescriptor,
	TCollectionItemExtension,
} from '@soxa-ui/setup'
import {
	useAdapter,
	useAdapterContext,
	useClickAction,
	useCollectionAdapter,
} from '../../../adapter'
import type { MenuCheckboxItemProps } from './base.component'

export function useSetupMenuCheckboxItem(props: MenuCheckboxItemProps) {
	const {
		contexts: [adapter, item],
	} = useAdapterContext((create, elevator) => {
		const adapter = create(MenuCheckboxItemDescriptor(), { ctrl: props.ctrl, props })

		const item = create(
			MenuCollectionCheckboxItemDescriptor(),
			{ props },
			{ bundle: adapter.bundle },
		).use(TCollectionItemExtension, { adapter, elevator })

		return [adapter, item] as const
	})

	const binding = {
		...useCollectionAdapter(useAdapter(adapter, props), item, props),
		context: item.instance.context,
	}
	const toggle = useClickAction(() => binding.context?.adapters.menu.toggle())

	return { ...binding, toggle }
}
