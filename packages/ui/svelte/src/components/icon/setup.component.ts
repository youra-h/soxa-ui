import { IconDescriptor } from '@soxa-ui/setup'
import { createSvelteAdapterContext, useAdapter, type TRootReceiver } from '../../adapter'
import type { IconProps } from './base.component'

export type TIconBinding = Pick<
	ReturnType<typeof setupIcon>,
	'state' | 'forwardProps' | 'attachElement'
>

export function setupIcon(getProps: () => IconProps, mountId: string, receive: TRootReceiver) {
	const adapter = createSvelteAdapterContext(IconDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	})

	return useAdapter(adapter, getProps, receive)
}
