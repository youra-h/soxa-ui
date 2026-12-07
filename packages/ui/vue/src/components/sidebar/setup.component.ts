import { SidebarDescriptor } from '@soxa-ui/setup'
import { createVueAdapterContext, useAdapter, useExpose, type SetupContext } from '../../adapter'
import BaseSidebar, { type SidebarProps } from './base.component'

export function useSetupSidebar(props: SidebarProps, { emit }: Pick<SetupContext, 'emit'>) {
	const adapter = createVueAdapterContext(SidebarDescriptor(), { ctrl: props.ctrl, props })

	return useAdapter(adapter, props, emit)
}

export default {
	name: '_Sidebar',
	extends: BaseSidebar,
	expose: useExpose(),
	setup(props: SidebarProps, context: SetupContext) {
		return useSetupSidebar(props, context)
	},
}
