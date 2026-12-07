import { DatePickerDescriptor, TFieldControlExtension } from '@soxa-ui/setup'
import {
	createSvelteAdapterContext,
	useAdapter,
	useElevator,
	type TRootReceiver,
} from '../../adapter'
import type { DatePickerProps } from './base.component'

export type TDatePickerBinding = Pick<
	ReturnType<typeof setupDatePicker>,
	'state' | 'forwardProps' | 'attachElement' | 'ctrl' | 'rootElement'
>

export function setupDatePicker(
	getProps: () => DatePickerProps,
	mountId: string,
	receive: TRootReceiver,
) {
	const elevator = useElevator()
	const adapter = createSvelteAdapterContext(DatePickerDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	}).use(TFieldControlExtension, { elevator })

	return useAdapter(adapter, getProps, receive)
}
