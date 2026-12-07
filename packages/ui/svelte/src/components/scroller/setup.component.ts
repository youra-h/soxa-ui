import { ScrollerDescriptor } from '@soxa-ui/setup'
import { createSvelteAdapterContext, useAdapter, type TRootReceiver } from '../../adapter'
import type { ScrollerProps } from './base.component'

export type TScrollerBinding = Pick<
	ReturnType<typeof setupScroller>,
	'state' | 'forwardProps' | 'attachElement'
>

export function setupScroller(
	getProps: () => ScrollerProps,
	mountId: string,
	receive: TRootReceiver,
) {
	const adapter = createSvelteAdapterContext(ScrollerDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	})

	return useAdapter(adapter, getProps, receive)
}
