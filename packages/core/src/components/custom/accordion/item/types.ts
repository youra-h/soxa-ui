import type { TAccordionVariant } from '../types'
import type {
	IValueControl,
	IValueControlProps,
	TValueControlVariantEvents,
} from '../../../base/value-control'
import type { TAria, TAriaAttributes, TChangeEvent, TValuePayload } from '../../../../common'
import type { IAccordionCollectionItemProps } from '../collection/types'

export type TAccordionArrowPlacement = 'start' | 'end'

export type TAccordionItemEvents = TValueControlVariantEvents<
	string | number,
	TAccordionVariant | undefined
> & {
	/** change:text */
	'change:text': (payload: TValuePayload<string>) => void
	/** Запись своего `text` — подправить или отменить (`TChangeEvent`) */
	'change:text:before': (e: TChangeEvent<string>) => void
	/** change:arrowPlacement */
	'change:arrowPlacement': (payload: TValuePayload<TAccordionArrowPlacement>) => void
	/** change:contentAria — набор атрибутов панели изменился */
	'change:contentAria': (payload: TValuePayload<TAriaAttributes>) => void
}

export interface IAccordionItemProps
	extends IValueControlProps<string | number>, IAccordionCollectionItemProps {
	variant?: TAccordionVariant
	/** Текст заголовка элемента */
	text?: string
	/** Позиция иконки-стрелки */
	arrowPlacement?: TAccordionArrowPlacement
}

export interface IAccordionItem<
	TProps extends IAccordionItemProps = IAccordionItemProps,
	TEvents extends TAccordionItemEvents = TAccordionItemEvents,
> extends IValueControl<string | number, TProps, TEvents> {
	/** Текст заголовка элемента */
	text: string
	/** Позиция иконки-стрелки */
	arrowPlacement: TAccordionArrowPlacement
	/** ARIA раскрывающейся панели: роль — секция, `id` и ссылку на заголовок — плагин */
	readonly contentAria: TAria
}
