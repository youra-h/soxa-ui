import { FileUploadDescriptor } from '@soxa-ui/setup'
import { createSvelteAdapterContext, useAdapter, type TRootReceiver } from '../../adapter'
import type { FileUploadProps } from './base.component'

export type TFileUploadBinding = Pick<
	ReturnType<typeof setupFileUpload>,
	'state' | 'forwardProps' | 'attachElement'
>

export function setupFileUpload(
	getProps: () => FileUploadProps,
	mountId: string,
	receive: TRootReceiver,
) {
	const adapter = createSvelteAdapterContext(FileUploadDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	})

	return useAdapter(adapter, getProps, receive)
}
