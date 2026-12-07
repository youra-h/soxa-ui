import { SelectGroupDescriptor, TItemGroupExtension } from '@soxa-ui/setup'
import {
	useAdapter,
	useExpose,
	VueElevatorFactory,
	createVueAdapterContext,
	type SetupContext,
} from '../../../adapter'
import BaseSelectGroup, { type SelectGroupProps } from './base.component'

/**
 * Группа опций входит в группировку коллекции Select: ключ группы — опциям
 * внутри, подпись — группировке. Отдаёт их проводка (`TItemGroupExtension`).
 */
export function useSetupSelectGroup(props: SelectGroupProps, { emit }: Pick<SetupContext, 'emit'>) {
	const adapter = createVueAdapterContext(SelectGroupDescriptor(), {
		ctrl: props.ctrl,
		props,
	}).use(TItemGroupExtension, { elevator: VueElevatorFactory })

	return useAdapter(adapter, props, emit)
}

export default {
	name: '_SelectGroup',
	extends: BaseSelectGroup,
	expose: useExpose(),
	setup(props: SelectGroupProps, context: SetupContext) {
		return useSetupSelectGroup(props, context)
	},
}
