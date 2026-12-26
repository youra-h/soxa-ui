import { ButtonDescriptor, TGroupedButtonExtension } from '@soxa-ui/setup'
import { controllerOptions, useComponent } from '../../adapter'
import type { ButtonProps } from './base.component'

export function useSetupButton(props: ButtonProps) {
	return useComponent(
		(create, elevator) =>
			create(ButtonDescriptor(), controllerOptions(props)).use(TGroupedButtonExtension, {
				elevator,
			}),
		props,
	)
}
