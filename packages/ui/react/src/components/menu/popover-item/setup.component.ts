import {
	MenuCollectionItemDescriptor,
	MenuPopoverItemDescriptor,
	TCollectionItemExtension,
} from '@soxa-ui/setup'
import {
	useAdapter,
	useAdapterContext,
	useClickAction,
	useCollectionAdapter,
	useRootElement,
} from '../../../adapter'
import type { MenuPopoverItemProps } from './base.component'

export function useSetupMenuPopoverItem(props: MenuPopoverItemProps) {
	const {
		contexts: [adapter, item],
	} = useAdapterContext((create, elevator) => {
		const adapter = create(MenuPopoverItemDescriptor(), { ctrl: props.ctrl, props })

		const item = create(
			MenuCollectionItemDescriptor(),
			{ props },
			{ bundle: adapter.bundle },
		).use(TCollectionItemExtension, { adapter, elevator })

		return [adapter, item] as const
	})

	const binding = useCollectionAdapter(useAdapter(adapter, props), item, props)
	const rootElement = useRootElement(binding.root)
	const expand = useClickAction(() => item.instance.context?.adapters.menu.open())

	return {
		...binding,
		context: item.instance.context,
		rootElement,
		expand,
	}
}
