import { DialogDescriptor } from '@soxa-ui/setup'
import { createSvelteAdapterContext, useAdapter, type TRootReceiver } from '../../adapter'
import type { DialogProps } from './base.component'

export type TDialogBinding = Pick<
	ReturnType<typeof setupDialog>,
	'state' | 'ctrl' | 'forwardProps' | 'attachElement'
>

export function setupDialog(getProps: () => DialogProps, mountId: string, receive: TRootReceiver) {
	const adapter = createSvelteAdapterContext(DialogDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	})

	return useAdapter(adapter, getProps, receive)
}
