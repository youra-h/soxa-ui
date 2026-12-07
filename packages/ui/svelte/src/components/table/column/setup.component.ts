import { TableColumnDescriptor } from '@soxa-ui/setup'
import { createSvelteAdapterContext, useAdapter, type TRootReceiver } from '../../../adapter'
import type { TableColumnProps } from './base.component'

export type TTableColumnBinding = Pick<
	ReturnType<typeof setupTableColumn>,
	'state' | 'ctrl' | 'forwardProps' | 'attachElement'
>

export function setupTableColumn(
	getProps: () => TableColumnProps,
	mountId: string,
	receive: TRootReceiver,
) {
	const adapter = createSvelteAdapterContext(TableColumnDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	})

	return useAdapter(adapter, getProps, receive)
}
