import { PopoverDescriptor } from '@soxa-ui/setup'
import { createSvelteAdapterContext, useAdapter, type TRootReceiver } from '../../adapter'
import type { PopoverProps } from './base.component'

export type TPopoverBinding = Pick<
	ReturnType<typeof setupPopover>,
	'state' | 'ctrl' | 'forwardProps' | 'attachElement' | 'rootElement'
>

export function setupPopover(
	getProps: () => PopoverProps,
	mountId: string,
	receive: TRootReceiver,
) {
	const adapter = createSvelteAdapterContext(PopoverDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	})

	return useAdapter(adapter, getProps, receive)
}
