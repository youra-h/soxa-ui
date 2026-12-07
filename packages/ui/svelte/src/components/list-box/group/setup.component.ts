import { ListBoxGroupDescriptor, TItemGroupExtension } from '@soxa-ui/setup'
import {
	createSvelteAdapterContext,
	useAdapter,
	useElevator,
	type TRootReceiver,
} from '../../../adapter'
import type { ListBoxGroupProps } from './base.component'

export type TListBoxGroupBinding = Pick<
	ReturnType<typeof setupListBoxGroup>,
	'state' | 'forwardProps' | 'attachElement'
>

export function setupListBoxGroup(
	getProps: () => ListBoxGroupProps,
	mountId: string,
	receive: TRootReceiver,
) {
	const elevator = useElevator()
	const adapter = createSvelteAdapterContext(ListBoxGroupDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	}).use(TItemGroupExtension, { elevator })

	return useAdapter(adapter, getProps, receive)
}
