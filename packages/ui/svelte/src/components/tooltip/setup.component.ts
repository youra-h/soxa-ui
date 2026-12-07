import { TooltipDescriptor } from '@soxa-ui/setup'
import { createSvelteAdapterContext, useAdapter, type TRootReceiver } from '../../adapter'
import type { TooltipProps } from './base.component'

export type TTooltipBinding = Pick<
	ReturnType<typeof setupTooltip>,
	'state' | 'forwardProps' | 'attachElement' | 'rootElement'
>

export function setupTooltip(
	getProps: () => TooltipProps,
	mountId: string,
	receive: TRootReceiver,
) {
	const adapter = createSvelteAdapterContext(TooltipDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	})

	return useAdapter(adapter, getProps, receive)
}
