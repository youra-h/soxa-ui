import type { TThemeRegistry, TValuePayload } from '../../../common'
import type { IControl, IControlProps, TControlVariantEvents } from '../../base/control'
import type { TCollectionStorageDriverEvents } from '../../base/collection'
import type { IAccordionCollectionProps } from './collection/types'
import type { IAccordionItem, IAccordionItemProps } from './item/types'

/** Color variants supplied by the theme for Accordion. */
export interface IAccordionVariants extends TThemeRegistry {}

export type TAccordionVariant = Extract<keyof IAccordionVariants, string>

/** View values supplied independently by the theme for Accordion. */
export interface IAccordionViews extends TThemeRegistry {}

export type TAccordionView = Extract<keyof IAccordionViews, string>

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
