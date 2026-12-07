import { DrawerDescriptor } from '@soxa-ui/setup'
import { useClickAction, useComponent } from '../../adapter'
import type { DrawerProps } from './base.component'

export function useSetupDrawer(props: DrawerProps) {
	const binding = useComponent(
		(create) => create(DrawerDescriptor(), { ctrl: props.ctrl, props }),
		props,
	)
	const close = useClickAction(() => binding.ctrl.requestClose('button'))

	return { ...binding, close }
}
