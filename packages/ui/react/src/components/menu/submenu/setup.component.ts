import {
	MenuCollectionItemDescriptor,
	MenuSubmenuCollectionDescriptor,
	MenuSubmenuDescriptor,
	TCollectionExtension,
	TCollectionItemExtension,
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
} from '@soxa-ui/setup'
import type { TMenuCollectionFacade } from '@soxa-ui/core'
import {
	useAdapter,
	useAdapterContext,
	useClickAction,
	useCollectionAdapter,
	useRootElement,
} from '../../../adapter'
import type { MenuSubmenuProps } from './base.component'

export function useSetupMenuSubmenu(
	props: MenuSubmenuProps,
	options?: ICollectionAdapterSetupOptions<TMenuCollectionFacade>,
) {
	const {
		contexts: [adapter, item, collectionAdapter],
		layer,
	} = useAdapterContext((create, elevator) => {
		const adapter = create(MenuSubmenuDescriptor(), { ctrl: props.ctrl, props })

		// Фасад пункта читает лифт меню над ним, фасад меню пишет свой: порядок вызовов не важен
		const item = create(
			MenuCollectionItemDescriptor(),
			{ props },
			{ bundle: adapter.bundle },
		).use(TCollectionItemExtension, { adapter, elevator })

		const collectionAdapter = create(
			MenuSubmenuCollectionDescriptor(),
			{ props, options: { owner: adapter.instance, engine: props.engine } },
			{ bundle: adapter.bundle },
		).use(TCollectionExtension, { elevator })

		installCollectionAdapterExtensions(collectionAdapter, elevator, options)

		return [adapter, item, collectionAdapter] as const
	})

	const binding = useCollectionAdapter(
		useCollectionAdapter(useAdapter(adapter, props), item, props),
		collectionAdapter,
		props,
	)
	const rootElement = useRootElement(binding.root)
	const expand = useClickAction(() => item.instance.context?.adapters.menu.open())

	return {
		...binding,
		context: item.instance.context,
		rootElement,
		layer,
		expand,
	}
}
