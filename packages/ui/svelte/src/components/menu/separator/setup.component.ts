import { MenuSeparatorDescriptor } from '@soxa-ui/setup'
import { createSvelteAdapterContext, useAdapter, type TRootReceiver } from '../../../adapter'
import type { MenuSeparatorProps } from './base.component'

export type TMenuSeparatorBinding = Pick<
	ReturnType<typeof setupMenuSeparator>,
	'state' | 'forwardProps' | 'attachElement'
>

export function setupMenuSeparator(
	getProps: () => MenuSeparatorProps,
	mountId: string,
	receive: TRootReceiver,
) {
	const adapter = createSvelteAdapterContext(MenuSeparatorDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	})

	return useAdapter(adapter, getProps, receive)
}
