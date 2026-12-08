import { PinInputDescriptor, TFieldControlExtension } from '@soxa-ui/setup'
import {
	createSvelteAdapterContext,
	useAdapter,
	useElevator,
	type TRootReceiver,
} from '../../adapter'
import type { PinInputProps } from './base.component'

export type TPinInputBinding = Pick<
	ReturnType<typeof setupPinInput>,
	'ctrl' | 'state' | 'forwardProps' | 'attachElement'
>

export function setupPinInput(
	getProps: () => PinInputProps,
	mountId: string,
	receive: TRootReceiver,
) {
	const elevator = useElevator()
	const adapter = createSvelteAdapterContext(PinInputDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	}).use(TFieldControlExtension, { elevator })

	return useAdapter(adapter, getProps, receive)
}
