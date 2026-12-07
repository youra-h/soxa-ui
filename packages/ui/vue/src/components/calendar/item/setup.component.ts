import {
	TCollectionItemExtension,
	CalendarItemDescriptor,
	CalendarCollectionItemDescriptor,
} from '@soxa-ui/setup'
import {
	useAdapter,
	joinBindings,
	useCollectionAdapter,
	useExpose,
	VueElevatorFactory,
	createVueAdapterContext,
	type SetupContext,
} from '../../../adapter'
import BaseCalendarItem, { type CalendarItemProps } from './base.component'

/**
 * Share the day model and its collection facade through the same plugin bundle.
 * Collection extensions provide date and selection state. Calendar plugins handle input.
 */
export function useSetupCalendarItem(
	props: CalendarItemProps,
	{ emit }: Pick<SetupContext, 'emit'>,
) {
	const adapter = createVueAdapterContext(CalendarItemDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	const itemAdapter = createVueAdapterContext(
		CalendarCollectionItemDescriptor(),
		{ props },
		{ bundle: adapter.bundle },
	).use(TCollectionItemExtension, { adapter, elevator: VueElevatorFactory })

	const itemBinding = useCollectionAdapter(itemAdapter, props, emit)
	const ownerBinding = useAdapter(adapter, props, emit)

	return joinBindings(ownerBinding, itemBinding)
}

export default {
	name: '_CalendarItem',
	extends: BaseCalendarItem,
	expose: useExpose(),
	setup(props: CalendarItemProps, context: SetupContext) {
		return useSetupCalendarItem(props, context)
	},
}
