import { DialogDescriptor } from '@soxa-ui/setup'
import { useClickAction, useComponent } from '../../adapter'
import type { DialogProps } from './base.component'

export function useSetupDialog(props: DialogProps) {
	const binding = useComponent(
		(create) => create(DialogDescriptor(), { ctrl: props.ctrl, props }),
		props,
	)
	const toggleMaximized = useClickAction(() => binding.ctrl.toggleMaximized())
	const close = useClickAction(() => binding.ctrl.requestClose('button'))

	return { ...binding, toggleMaximized, close }
}
