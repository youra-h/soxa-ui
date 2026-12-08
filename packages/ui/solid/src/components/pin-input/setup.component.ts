import { PinInputDescriptor, TFieldControlExtension } from '@soxa-ui/setup'
import { createSolidAdapterContext, useAdapter, useElevator } from '../../adapter'
import type { PinInputProps } from './base.component'

export function setupPinInput(props: PinInputProps) {
	const { elevator, layer } = useElevator()
	const adapter = createSolidAdapterContext(PinInputDescriptor(), {
		ctrl: props.ctrl,
		props,
	}).use(TFieldControlExtension, { elevator })

	return { ...useAdapter(adapter, props), layer }
}
