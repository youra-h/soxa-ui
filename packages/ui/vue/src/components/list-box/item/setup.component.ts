import {
	TCollectionItemExtension,
	ListBoxItemDescriptor,
	ListBoxCollectionItemDescriptor,
} from '@soxa-ui/setup'
import {
	useAdapter,
	extendBinding,
	joinBindings,
	useCollectionAdapter,
	useExpose,
	VueElevatorFactory,
	roleIcon,
	useSplitAttrs,
	createVueAdapterContext,
	type SetupContext,
} from '../../../adapter'
import BaseListBoxItem, { type ListBoxItemProps } from './base.component'

export function useSetupListBoxItem(props: ListBoxItemProps, { emit }: Pick<SetupContext, 'emit'>) {
	const adapter = createVueAdapterContext(ListBoxItemDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	const itemAdapter = createVueAdapterContext(
		ListBoxCollectionItemDescriptor(),
		{ props },
		{ bundle: adapter.bundle },
	).use(TCollectionItemExtension, { adapter, elevator: VueElevatorFactory })

	const itemBinding = useCollectionAdapter(itemAdapter, props, emit)
	const ownerBinding = useAdapter(adapter, props, emit)

	return extendBinding(joinBindings(ownerBinding, itemBinding), {
		context: itemAdapter.instance.context,
		indicatorIconTag: roleIcon('check'),
		...useSplitAttrs(),
	})
}

export default {
	name: '_ListBoxItem',
	inheritAttrs: false,
	extends: BaseListBoxItem,
	expose: useExpose(),
	setup(props: ListBoxItemProps, context: SetupContext) {
		return useSetupListBoxItem(props, context)
	},
}
