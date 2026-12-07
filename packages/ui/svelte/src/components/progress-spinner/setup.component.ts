import { ProgressSpinnerDescriptor } from '@soxa-ui/setup'
import { createSvelteAdapterContext, useAdapter, type TRootReceiver } from '../../adapter'
import type { ProgressSpinnerProps } from './base.component'

export type TProgressSpinnerBinding = Pick<
	ReturnType<typeof setupProgressSpinner>,
	'state' | 'forwardProps' | 'attachElement'
>

export function setupProgressSpinner(
	getProps: () => ProgressSpinnerProps,
	mountId: string,
	receive: TRootReceiver,
) {
	const adapter = createSvelteAdapterContext(ProgressSpinnerDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	})

	return useAdapter(adapter, getProps, receive)
}
