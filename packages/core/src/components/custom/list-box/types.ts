import type { TThemeRegistry, TValuePayload } from '../../../common'
import type {
	IValueControl,
	IValueControlProps,
	TValueControlVariantEvents,
} from '../../base/value-control'
import type { TCollectionStorageDriverEvents } from '../../base/collection'
import type { IList, IListProps, TListEvents } from '../list'
import type { IListBoxCollectionProps } from './collection/types'
import type { IListBoxItem, IListBoxItemProps } from './item/types'

/** Color variants supplied by the theme for ListBox. */
export interface IListBoxVariants extends TThemeRegistry {}

export type TListBoxVariant = Extract<keyof IListBoxVariants, string>

/** View values supplied independently by the theme for ListBox. */
export interface IListBoxViews extends TThemeRegistry {}

export type TListBoxView = Extract<keyof IListBoxViews, string>

/**
 * Значение списка — то, что выбрано, в виде значений элементов.
 *
 * Скаляр в режиме `single`, массив в `multiple`, `undefined` когда не выбрано
 * ничего. Не отдельное состояние, а проекция выбора коллекции: связь в обе
 * стороны держит `TValueSelectionExtension`.
 */
export type TListBoxValue = string | number | (string | number)[] | undefined

export type TListBoxEvents = TValueControlVariantEvents<
	TListBoxValue,
	TListBoxVariant | undefined
> &
	TCollectionStorageDriverEvents<IListBoxItem> &
	TListEvents & {
		/** change:view */
		'change:view': (payload: TValuePayload<TListBoxView | undefined>) => void
	}

/**
 * Пропсы самого компонента (без коллекционной части).
 *
 * Списочные свойства приходят из `IListProps` — общего контракта с Select.
 * Общий там только контракт: реализация у каждого своя, потому что предок
 * занят (`TValueControl` здесь, `TInputControl` там).
 */
export interface IListBoxComponentProps extends IValueControlProps<TListBoxValue>, IListProps {
	variant?: TListBoxVariant
	/** Внешний вид компонента */
	view?: TListBoxView
}

/** Полный набор пропсов ListBox: компонентные + коллекция (engine, items, mode). */
export interface IListBoxProps
	extends IListBoxComponentProps, IListBoxCollectionProps<IListBoxItemProps, IListBoxItem> {}

export interface IListBox<
	TProps extends IListBoxComponentProps = IListBoxProps,
	TEvents extends TListBoxEvents = TListBoxEvents,
>
	extends IValueControl<TListBoxValue, TProps, TEvents>, IList {
	/** Внешний вид компонента */
	view: TListBoxView | undefined
}
