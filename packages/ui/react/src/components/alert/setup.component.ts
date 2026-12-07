import { AlertDescriptor } from '@soxa-ui/setup'
import { useClickAction, useComponent } from '../../adapter'
import type { AlertProps } from './base.component'

export function useSetupAlert(props: AlertProps) {
	const binding = useComponent(
		(create) => create(AlertDescriptor(), { ctrl: props.ctrl, props }),
		props,
	)
	const close = useClickAction(() => binding.ctrl.hide())

	return { ...binding, close }
}
