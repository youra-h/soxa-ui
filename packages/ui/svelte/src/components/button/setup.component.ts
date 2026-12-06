import { ButtonDescriptor } from '@soxa-ui/setup'
import { createSvelteAdapterContext, useAdapter, type TRootReceiver } from '../../adapter'
import type { ButtonProps } from './base.component'

export type TButtonBinding = Pick<
	ReturnType<typeof setupButton>,
	'state' | 'forwardProps' | 'attachElement'
>

export function setupButton(getProps: () => ButtonProps, mountId: string, receive: TRootReceiver) {
	const adapter = createSvelteAdapterContext(ButtonDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	})

	return useAdapter(adapter, getProps, receive)
}
