import type { TThemeRegistry } from '../../../common'
import type { TValuePayload } from '../../../common'
import type { IControl, IControlProps, TControlVariantEvents } from '../../base/control'
import type { TCollectionStorageDriverEvents } from '../../base/collection'
import type { TButtonView } from '../button/types'
import type { IAccordionCollectionProps } from './collection/types'
import type { IAccordionItem, IAccordionItemProps } from './item/types'

/** Color variants supplied by the theme for Accordion. */
export interface IAccordionVariants extends TThemeRegistry {}

export type TAccordionVariant = Extract<keyof IAccordionVariants, string>

/**
 * Вид секций — значение `TButtonView` целиком: заголовок каждой секции рисует
 * `Button`, и вид Accordion это ровно вид, который он берёт. Своего реестра
 * нет: пробрасывая значение в строку, его нельзя было бы типизировать.
 */
export type TAccordionView = TButtonView

export type TAccordionEvents = TControlVariantEvents<TAccordionVariant | undefined> &
	TCollectionStorageDriverEvents<IAccordionItem> & {
		/** change:view */
		'change:view': (payload: TValuePayload<TAccordionView | undefined>) => void
	}

/** Пропсы самого компонента Accordion (без коллекционной части). */
export interface IAccordionComponentProps extends IControlProps {
	variant?: TAccordionVariant
	/** Внешний вид секций. Не задан — заголовки выглядят видом темы по умолчанию */
	view?: TAccordionView
}

/** Полный набор пропсов Accordion: компонент + коллекция (engine, items, trackBy, mode). */
export interface IAccordionProps
	extends
		IAccordionComponentProps,
		IAccordionCollectionProps<IAccordionItemProps, IAccordionItem> {}

export interface IAccordion extends IControl<IAccordionProps, TAccordionEvents> {
	/** Внешний вид секций */
	view: TAccordionView | undefined
}
