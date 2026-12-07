import type { TCalendarCollectionFacade } from '@soxa-ui/core'
import {
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
	TCollectionExtension,
	CalendarDescriptor,
	CalendarCollectionDescriptor,
} from '@soxa-ui/setup'
import {
	useAdapter,
	extendBinding,
	joinBindings,
	useExpose,
	useCollectionAdapter,
	roleIcon,
	VueElevatorFactory,
	createVueAdapterContext,
	type SetupContext,
} from '../../adapter'
import BaseCalendar, { type CalendarProps } from './base.component'

/**
 * Bind the Calendar and its grid facade to one plugin bundle.
 * DatePicker can supply an engine to issue calendar commands. The facade builds
 * its day items from the displayed months and keys them by date.
 */
export function useSetupCalendar(
	props: CalendarProps,
	{ emit }: Pick<SetupContext, 'emit'>,
	options?: ICollectionAdapterSetupOptions<TCalendarCollectionFacade>,
) {
	const adapter = createVueAdapterContext(CalendarDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	const collectionAdapter = createVueAdapterContext(
		CalendarCollectionDescriptor(),
		{
			props,
			// completeEngine fills in missing extensions on a supplied engine or creates an engine.
			options: { owner: adapter.instance, engine: props.engine },
		},
		{ bundle: adapter.bundle },
	).use(TCollectionExtension, { elevator: VueElevatorFactory })

	installCollectionAdapterExtensions(collectionAdapter, VueElevatorFactory, options)

	const refsCollection = useCollectionAdapter(collectionAdapter, props, emit)
	const refs = useAdapter(adapter, props, emit)

	return extendBinding(joinBindings(refs, refsCollection), {
		/** The theme mirrors the shared arrow icon toward the start of the row. */
		arrowIconTag: roleIcon('arrowRight'),
	})
}

export default {
	name: '_Calendar',
	extends: BaseCalendar,
	expose: useExpose(),
	setup(props: CalendarProps, context: SetupContext) {
		return useSetupCalendar(props, context)
	},
}
