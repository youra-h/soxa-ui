import {
	AccordionCollectionItemDescriptor,
	AccordionItemDescriptor,
	TCollectionItemExtension,
} from '@soxa-ui/setup'
import {
	useAdapter,
	useAdapterContext,
	useClickAction,
	useCollectionAdapter,
} from '../../../adapter'
import type { AccordionItemProps } from './base.component'

/**
 * Assembles the section and its collection facade. `toggle` is the ref for the
 * header node: a click toggles the section through the collection
 * (AGENTS.md (React), «Клик части»).
 */
export function useSetupAccordionItem(props: AccordionItemProps) {
	const {
		contexts: [adapter, item],
	} = useAdapterContext((create, elevator) => {
		const adapter = create(AccordionItemDescriptor(), { ctrl: props.ctrl, props })

		const item = create(
			AccordionCollectionItemDescriptor(),
			{ props },
			{ bundle: adapter.bundle },
		).use(TCollectionItemExtension, { adapter, elevator })

		return [adapter, item] as const
	})

	const binding = useCollectionAdapter(useAdapter(adapter, props), item, props)
	const context = item.instance.context
	const toggle = useClickAction(() => context?.adapters.selection.toggle())

	return { ...binding, context, toggle }
}
