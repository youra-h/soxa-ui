import { TextareaDescriptor, TFieldControlExtension } from '@soxa-ui/setup'
import {
	createSvelteAdapterContext,
	useAdapter,
	useElevator,
	type TRootReceiver,
} from '../../adapter'
import type { TextareaProps } from './base.component'

export type TTextareaBinding = Pick<
	ReturnType<typeof setupTextarea>,
	'state' | 'forwardProps' | 'attachElement'
>

export function setupTextarea(
	getProps: () => TextareaProps,
	mountId: string,
	receive: TRootReceiver,
) {
	const elevator = useElevator()
	const adapter = createSvelteAdapterContext(TextareaDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	}).use(TFieldControlExtension, { elevator })

	return useAdapter(adapter, getProps, receive)
}
