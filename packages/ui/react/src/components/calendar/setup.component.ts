import type { TCalendarCollectionFacade } from '@soxa-ui/core'
import {
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
	CalendarCollectionDescriptor,
	CalendarDescriptor,
	TCollectionExtension,
} from '@soxa-ui/setup'
import { useAdapter, useAdapterContext, useCollectionAdapter } from '../../adapter'
import type { CalendarProps } from './base.component'

export function useSetupCalendar(
	props: CalendarProps,
	options?: ICollectionAdapterSetupOptions<TCalendarCollectionFacade>,
) {
	const {
		contexts: [adapter, collectionAdapter],
		layer,
	} = useAdapterContext((create, elevator) => {
		const adapter = create(CalendarDescriptor(), { ctrl: props.ctrl, props })

		const collectionAdapter = create(
			CalendarCollectionDescriptor(),
			{
				props,
				// Движок снаружи: дали — фасад работает на нём, нет — соберёт свой
				options: { owner: adapter.instance, engine: props.engine },
			},
			{ bundle: adapter.bundle },
		).use(TCollectionExtension, { elevator })

		installCollectionAdapterExtensions(collectionAdapter, elevator, options)

		return [adapter, collectionAdapter] as const
	})

	return {
		...useCollectionAdapter(useAdapter(adapter, props), collectionAdapter, props),
		layer,
	}
}
