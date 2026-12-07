import { ProgressLinearDescriptor } from '@soxa-ui/setup'
import { createSvelteAdapterContext, useAdapter, type TRootReceiver } from '../../adapter'
import type { ProgressLinearProps } from './base.component'

export type TProgressLinearBinding = Pick<
	ReturnType<typeof setupProgressLinear>,
	'state' | 'forwardProps' | 'attachElement'
>

export function setupProgressLinear(
	getProps: () => ProgressLinearProps,
	mountId: string,
	receive: TRootReceiver,
) {
	const adapter = createSvelteAdapterContext(ProgressLinearDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	})

	return useAdapter(adapter, getProps, receive)
}
