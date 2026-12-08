import { PinInputDescriptor, TFieldControlExtension } from '@soxa-ui/setup'
import type { IPinInput } from '@soxa-ui/core'
import { AngularElevatorFactory, createAngularAdapterContext, useAdapter } from '../../adapter'
import type { TBinding } from '../../adapter'

export function setupPinInput(ctrl: IPinInput | undefined, props: object): TBinding<IPinInput> {
	const adapter = createAngularAdapterContext(PinInputDescriptor(), { ctrl, props }).use(
		TFieldControlExtension,
		{ elevator: AngularElevatorFactory },
	)

	return useAdapter(adapter)
}
