import { ToggleButtonDescriptor } from '@soxa-ui/setup'
import { createSvelteAdapterContext, useAdapter, type TRootReceiver } from '../../adapter'
import type { ToggleButtonProps } from './base.component'

export type TToggleButtonBinding = Pick<
	ReturnType<typeof setupToggleButton>,
	'state' | 'forwardProps' | 'attachElement'
>

export function setupToggleButton(
	getProps: () => ToggleButtonProps,
	mountId: string,
	receive: TRootReceiver,
) {
	const adapter = createSvelteAdapterContext(ToggleButtonDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	})

	return useAdapter(adapter, getProps, receive)
}
