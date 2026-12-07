import type { TSelectCollectionFacade } from '@soxa-ui/core'
import {
	SelectCollectionDescriptor,
	SelectDescriptor,
	TCollectionExtension,
	TFieldControlExtension,
	TVirtualCollectionExtension,
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
} from '@soxa-ui/setup'
import { useAdapter, useAdapterContext, useCollectionAdapter, useRootElement } from '../../adapter'
import type { SelectProps } from './base.component'

export function useSetupSelect(
	props: SelectProps,
	options?: ICollectionAdapterSetupOptions<TSelectCollectionFacade>,
) {
	const {
		contexts: [adapter, collectionAdapter],
		layer,
	} = useAdapterContext((create, elevator) => {
		const adapter = create(SelectDescriptor(), { ctrl: props.ctrl, props }).use(
			TFieldControlExtension,
			{ elevator },
		)

		const collectionAdapter = create(
			SelectCollectionDescriptor(),
			{
				props,
				options: { owner: adapter.instance, engine: props.engine },
			},
			{ bundle: adapter.bundle },
		)
			.use(TCollectionExtension, { elevator })
			.use(TVirtualCollectionExtension, { elevator })

		installCollectionAdapterExtensions(collectionAdapter, elevator, options)

		return [adapter, collectionAdapter] as const
	})

	const binding = useCollectionAdapter(useAdapter(adapter, props), collectionAdapter, props)

	return {
		...binding,
		rootElement: useRootElement(binding.root),
		field: adapter.instance.field,
		layer,
	}
}
