import { ProgressLinearDescriptor } from '@soxa-ui/setup'
import { useAdapter, useExpose, createVueAdapterContext, type SetupContext } from '../../adapter'
import BaseProgressLinear, { type ProgressLinearProps } from './base.component'

/**
 * Логики здесь нет: долю, `aria-value*`, `data-indeterminate` и модификатор
 * оси считает ядро, бег рисует тема. Выход `percentStyle` шаблон кладёт в
 * `:style` корня.
 */
export function useSetupProgressLinear(
	props: ProgressLinearProps,
	{ emit }: Pick<SetupContext, 'emit'>,
) {
	const adapter = createVueAdapterContext(ProgressLinearDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	return useAdapter(adapter, props, emit)
}

export default {
	name: '_ProgressLinear',
	extends: BaseProgressLinear,
	expose: useExpose(),
	setup(props: ProgressLinearProps, context: SetupContext) {
		return useSetupProgressLinear(props, context)
	},
}
