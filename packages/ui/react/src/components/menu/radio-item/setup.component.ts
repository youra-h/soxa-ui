import {
	MenuCollectionRadioItemDescriptor,
	MenuRadioItemDescriptor,
	TCollectionItemExtension,
	TMenuRadioItemExtension,
} from '@soxa-ui/setup'
import {
	useAdapter,
	useAdapterContext,
	useClickAction,
	useCollectionAdapter,
} from '../../../adapter'
import type { MenuRadioItemProps } from './base.component'

export function useSetupMenuRadioItem(props: MenuRadioItemProps) {
	const {
		contexts: [adapter, item],
	} = useAdapterContext((create, elevator) => {
		const adapter = create(MenuRadioItemDescriptor(), { ctrl: props.ctrl, props }).use(
			TMenuRadioItemExtension,
			{ elevator },
		)

		const item = create(
			MenuCollectionRadioItemDescriptor(),
			{ props },
			{ bundle: adapter.bundle },
		).use(TCollectionItemExtension, { adapter, elevator })

		return [adapter, item] as const
	})

	const binding = {
		...useCollectionAdapter(useAdapter(adapter, props), item, props),
		context: item.instance.context,
	}
	const check = useClickAction(() => binding.context?.adapters.menu.check())

	return { ...binding, check }
}
