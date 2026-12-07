import { TVirtualExtension, VirtualDescriptor } from '@soxa-ui/setup'
import {
	useAdapter,
	useExpose,
	VueElevatorFactory,
	createVueAdapterContext,
	type SetupContext,
} from '../../adapter'
import BaseVirtual, { type VirtualProps } from './base.component'

/**
 * Окно для длинных списков: коллекции внутри (ListBox, Table) рисуют только
 * видимые элементы. Своего узла у компонента нет — один слот, как у
 * DragAndDrop; окно коллекциям опускает проводка обёртки по лифту.
 */
export function useSetupVirtual(props: VirtualProps, { emit }: Pick<SetupContext, 'emit'>) {
	const adapter = createVueAdapterContext(VirtualDescriptor(), {
		ctrl: props.ctrl,
		props,
	}).use(TVirtualExtension, { elevator: VueElevatorFactory })

	return useAdapter(adapter, props, emit)
}

export default {
	name: '_Virtual',
	extends: BaseVirtual,
	expose: useExpose(),
	setup(props: VirtualProps, context: SetupContext) {
		return useSetupVirtual(props, context)
	},
}
