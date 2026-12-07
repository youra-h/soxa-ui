import {
	TCollectionItemExtension,
	TagsCollectionItemDescriptor,
	TagsItemDescriptor,
} from '@soxa-ui/setup'
import {
	useAdapter,
	useAdapterContext,
	useClickAction,
	useCollectionAdapter,
} from '../../../adapter'
import type { TagsItemProps } from './base.component'

export function useSetupTagsItem(props: TagsItemProps) {
	const {
		contexts: [adapter, item],
	} = useAdapterContext((create, elevator) => {
		const adapter = create(TagsItemDescriptor(), { ctrl: props.ctrl, props })

		const item = create(
			TagsCollectionItemDescriptor(),
			{ props },
			{ bundle: adapter.bundle },
		).use(TCollectionItemExtension, { adapter, elevator })

		return [adapter, item] as const
	})

	const binding = {
		...useCollectionAdapter(useAdapter(adapter, props), item, props),
		context: item.instance.context,
	}
	const close = useClickAction((event) => {
		// Stopped at the cross: the roots of the tag and the set and the Select field would
		// take the click as theirs
		event.stopPropagation()
		binding.context?.adapters.tags.close()
	})

	return { ...binding, close }
}
