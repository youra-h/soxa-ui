import { SeparatorDescriptor } from '@soxa-ui/setup'
import { createSvelteAdapterContext, useAdapter, type TRootReceiver } from '../../adapter'
import type { SeparatorProps } from './base.component'

export type TSeparatorBinding = Pick<
	ReturnType<typeof setupSeparator>,
	'state' | 'forwardProps' | 'attachElement'
>

export function setupSeparator(
	getProps: () => SeparatorProps,
	mountId: string,
	receive: TRootReceiver,
) {
	const adapter = createSvelteAdapterContext(SeparatorDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	})

	return useAdapter(adapter, getProps, receive)
}
