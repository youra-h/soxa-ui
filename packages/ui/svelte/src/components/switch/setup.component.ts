import { SwitchDescriptor, TFieldControlExtension } from '@soxa-ui/setup'
import {
	createSvelteAdapterContext,
	useAdapter,
	useElevator,
	type TRootReceiver,
} from '../../adapter'
import type { SwitchProps } from './base.component'

export type TSwitchBinding = Pick<
	ReturnType<typeof setupSwitch>,
	'ctrl' | 'state' | 'forwardProps' | 'attachElement'
>

export function setupSwitch(getProps: () => SwitchProps, mountId: string, receive: TRootReceiver) {
	const elevator = useElevator()
	const adapter = createSvelteAdapterContext(SwitchDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	}).use(TFieldControlExtension, { elevator })

	return useAdapter(adapter, getProps, receive)
}
