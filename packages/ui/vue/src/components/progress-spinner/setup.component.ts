import { ProgressSpinnerDescriptor } from '@soxa-ui/setup'
import { useAdapter, useExpose, createVueAdapterContext, type SetupContext } from '../../adapter'
import BaseProgressSpinner, { type ProgressSpinnerProps } from './base.component'

/**
 * Логики здесь нет: долю, `aria-value*` и `data-indeterminate` считает ядро,
 * рисунок и бег — тема. Выход `fractionStyle` шаблон кладёт в `:style` корня.
 */
export function useSetupProgressSpinner(
	props: ProgressSpinnerProps,
	{ emit }: Pick<SetupContext, 'emit'>,
) {
	const adapter = createVueAdapterContext(ProgressSpinnerDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	return useAdapter(adapter, props, emit)
}

export default {
	name: '_ProgressSpinner',
	extends: BaseProgressSpinner,
	expose: useExpose(),
	setup(props: ProgressSpinnerProps, context: SetupContext) {
		return useSetupProgressSpinner(props, context)
	},
}
