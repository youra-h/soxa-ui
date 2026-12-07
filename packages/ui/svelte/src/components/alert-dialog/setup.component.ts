import { AlertDialogDescriptor } from '@soxa-ui/setup'
import { createSvelteAdapterContext, useAdapter, type TRootReceiver } from '../../adapter'
import type { AlertDialogProps } from './base.component'

export type TAlertDialogBinding = Pick<
	ReturnType<typeof setupAlertDialog>,
	'state' | 'forwardProps' | 'attachElement' | 'ctrl'
>

export function setupAlertDialog(
	getProps: () => AlertDialogProps,
	mountId: string,
	receive: TRootReceiver,
) {
	const adapter = createSvelteAdapterContext(AlertDialogDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	})

	return useAdapter(adapter, getProps, receive)
}
