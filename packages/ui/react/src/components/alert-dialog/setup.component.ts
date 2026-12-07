import { AlertDialogDescriptor } from '@soxa-ui/setup'
import { useClickAction, useComponent } from '../../adapter'
import type { AlertDialogProps } from './base.component'

export function useSetupAlertDialog(props: AlertDialogProps) {
	const binding = useComponent(
		(create) => create(AlertDialogDescriptor(), { ctrl: props.ctrl, props }),
		props,
	)
	const ctrl = binding.ctrl
	const confirm = useClickAction(ctrl.confirm)
	const cancel = useClickAction(ctrl.cancel)
	const close = useClickAction(() => ctrl.requestClose('button'))

	return { ...binding, confirm, cancel, close }
}
