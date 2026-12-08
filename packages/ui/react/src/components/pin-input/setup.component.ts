import { PinInputDescriptor, TFieldControlExtension } from '@soxa-ui/setup'
import { useComponent } from '../../adapter'
import type { PinInputProps } from './base.component'

export function useSetupPinInput(props: PinInputProps) {
	return useComponent(
		(create, elevator) =>
			create(PinInputDescriptor(), { ctrl: props.ctrl, props }).use(TFieldControlExtension, {
				elevator,
			}),
		props,
	)
}
