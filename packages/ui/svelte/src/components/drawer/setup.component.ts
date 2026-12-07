import { DrawerDescriptor } from '@soxa-ui/setup'
import { createSvelteAdapterContext, useAdapter, type TRootReceiver } from '../../adapter'
import type { DrawerProps } from './base.component'

export type TDrawerBinding = Pick<
	ReturnType<typeof setupDrawer>,
	'state' | 'ctrl' | 'forwardProps' | 'attachElement'
>

export function setupDrawer(getProps: () => DrawerProps, mountId: string, receive: TRootReceiver) {
	const adapter = createSvelteAdapterContext(DrawerDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	})

	return useAdapter(adapter, getProps, receive)
}
