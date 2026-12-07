import { MenuSeparatorDescriptor } from '@soxa-ui/setup'
import { useAdapter, useExpose, createVueAdapterContext, type SetupContext } from '../../../adapter'
import BaseMenuSeparator, { type MenuSeparatorProps } from './base.component'

export function useSetupMenuSeparator(
	props: MenuSeparatorProps,
	{ emit }: Pick<SetupContext, 'emit'>,
) {
	const adapter = createVueAdapterContext(MenuSeparatorDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	return useAdapter(adapter, props, emit)
}

export default {
	name: '_MenuSeparator',
	extends: BaseMenuSeparator,
	expose: useExpose(),
	setup(props: MenuSeparatorProps, context: SetupContext) {
		return useSetupMenuSeparator(props, context)
	},
}
