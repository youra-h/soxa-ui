import { ScrollerDescriptor } from '@soxa-ui/setup'
import {
	useAdapter,
	extendBinding,
	useExpose,
	roleIcon,
	createVueAdapterContext,
	type SetupContext,
} from '../../adapter'
import BaseScroller, { type ScrollerProps } from './base.component'

/**
 * Логики здесь нет: края ленты и её листание — `TScrollerViewportPlugin`,
 * выключенность кнопок и `tabindex` вьюпорта — ядро. Разметка раскладывает
 * то, что они отдали.
 *
 * Инстанс наружу не отдаётся: нажатия ловит плагин на корне, и обработчику в
 * разметке взяться неоткуда.
 */
export function useSetupScroller(props: ScrollerProps, { emit }: Pick<SetupContext, 'emit'>) {
	const adapter = createVueAdapterContext(ScrollerDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	return extendBinding(useAdapter(adapter, props, emit), {
		/** The theme mirrors the shared arrow icon for the previous direction. */
		arrowIconTag: roleIcon('arrowRight'),
	})
}

export default {
	name: '_Scroller',
	extends: BaseScroller,
	expose: useExpose(),
	setup(props: ScrollerProps, context: SetupContext) {
		return useSetupScroller(props, context)
	},
}
