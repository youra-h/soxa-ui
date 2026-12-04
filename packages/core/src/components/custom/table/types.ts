import type { TThemeRegistry } from '../../../common'
import type { TAttributes, TAttributesMap } from '../../../common'
import type { TValuePayload } from '../../../common'
import type { IControl, IControlProps, TControlVariantEvents } from '../../base/control'
import type { ITableCollectionProps } from './collection/types'
import type { TTableResizePreview } from './column/types'

/** Color variants supplied by the theme for Table. */
export interface ITableVariants extends TThemeRegistry {}

export type TTableVariant = Extract<keyof ITableVariants, string>

/**
 * Как гибкие колонки — колонки без своей ширины — делят место таблицы.
 *
 * - `none` — не делят: каждая в ширине по умолчанию, прижатой к своим
 *   границам, и таблица шириной в сумму колонок;
 * - `auto` — таблица во всю ширину места: гибкие колонки растут от ширины по
 *   умолчанию до `maxWidth`, деля место поровну;
 * - `contain` — гибкие колонки ровно заполняют место: сжимаются до
 *   `minWidth` и растут до `maxWidth`.
 *
 * Места не хватает и в самой узкой раскладке — таблица шире места, и её окно
 * прокручивается. Значение библиотеки, а не темы: его читает ядро.
 */
export type TTableColumnFit = 'none' | 'auto' | 'contain'

/**
 * Что идёт за жестом перестановки колонки, пока её несут.
 *
 * - `none` — только взятый заголовок: он идёт за указателем, соседи стоят,
 *   место вставки показывает линия, а отпущенная колонка встаёт сразу, без
 *   приземления. Ни сдвигов, ни переходов — самый дешёвый жест: на таблице
 *   без окна в тысячи строк он стоит столько же, сколько перестановка до
 *   живого жеста;
 * - `head` — шапка: соседи взятого заголовка расступаются, а тело стоит до
 *   отпускания, и на время жеста подписи шапки не совпадают с данными под
 *   ними;
 * - `column` — шапка и ячейки нарисованных строк: колонка видна в теле
 *   целиком, ячейки соседей идут за своими заголовками. Цена — стиль каждой
 *   нарисованной ячейки на каждую смену места и на взятие и отпускание
 *   колонки: в окне `Virtual` их сотни, без окна — по ячейке на колонку
 *   каждой строки. Платит за неё только жест: на покое таблица в `column`
 *   стоит столько же, сколько в `head`.
 *
 * Модель переставляется одинаково — один раз, когда колонку отпустили. Читает
 * значение расширение колонок: в `column` оно ставит таблице признак
 * `data-reorder-preview` на время жеста, рисует тело по нему тема, и только с
 * движением: без него соседи стоят, а место показывает линия, как в `none`.
 * В `none` расширение меток соседям не пишет, а взятой колонке ставит
 * `data-still` — по нему тема и с движением держит шапку на месте, — и
 * плагин жеста переставляет колонку на отпускании, не дожидаясь приземления.
 * Значение библиотеки, а не темы: смысл у него один в любой теме.
 */
export type TTableReorderPreview = 'none' | 'head' | 'column'

export type TTableEvents = TControlVariantEvents<TTableVariant | undefined> & {
	'change:scrollAttrs': (payload: TValuePayload<TAttributesMap>) => void
	/** change:locale */
	'change:locale': (payload: TValuePayload<string>) => void
	/** change:stickyHead */
	'change:stickyHead': (payload: TValuePayload<boolean>) => void
	/** change:columnFit */
	'change:columnFit': (payload: TValuePayload<TTableColumnFit>) => void
	/** change:reorderPreview */
	'change:reorderPreview': (payload: TValuePayload<TTableReorderPreview>) => void
	/** change:resizePreview */
	'change:resizePreview': (payload: TValuePayload<TTableResizePreview>) => void
	/** change:resizable */
	'change:resizable': (payload: TValuePayload<boolean>) => void
	/** change:reorderable */
	'change:reorderable': (payload: TValuePayload<boolean>) => void
}

/** Полный набор пропсов таблицы: свои и коллекции строк (`ITableCollectionProps`). */
export interface ITableProps extends IControlProps, ITableCollectionProps {
	variant?: TTableVariant
	/**
	 * Язык таблицы — тег BCP 47. По нему сортировка сравнивает строки:
	 * алфавит языка и числа внутри строк. Невалидный — `en-US`. В разметке его
	 * нет: с setup его пишет плагин языка — тег локали поддерева
	 */
	locale?: string
	/**
	 * Закреплённая шапка: шапка стоит у верхнего края прокрутки — контейнера
	 * или страницы, — а строки уходят под неё. Без него шапка уезжает вместе
	 * со строками
	 */
	stickyHead?: boolean
	/**
	 * Как колонки без своей ширины делят место таблицы: `none` — стоят в
	 * ширине по умолчанию, `auto` — растут до `maxWidth` во всю ширину места,
	 * `contain` — ровно заполняют место, сжимаясь до `minWidth`
	 */
	columnFit?: TTableColumnFit
	/**
	 * Что идёт за жестом перестановки колонки: `none` — только взятый
	 * заголовок, соседи стоят, место — линия, колонка встаёт сразу; `head` —
	 * шапка, тело стоит до отпускания; `column` — шапка и ячейки нарисованных
	 * строк. Теме значение не уходит: в `column` расширение колонок ставит
	 * таблице признак `data-reorder-preview` только на время жеста, в `none`
	 * — взятой колонке `data-still`
	 */
	reorderPreview?: TTableReorderPreview
	/**
	 * Что идёт за протяжкой ручки ширины: `live` — сама колонка, ширина
	 * пишется на каждый шаг указателя; `deferred` — призрак новой границы, а
	 * ширина пишется на отпускании, и таблица в жесте не перекладывается.
	 * Клавиши пишут сразу в обоих. Теме значение не уходит: призрак рисуется по
	 * `data-resize-ghost` заголовка, только на время жеста
	 */
	resizePreview?: TTableResizePreview
	/**
	 * Пользователь меняет ширину колонок ручкой — у колонок без своего
	 * `resizable`. Своё значение колонки сильнее
	 */
	resizable?: boolean
	/**
	 * Пользователь переставляет колонки — у колонок без своего `reorderable`.
	 * Своё значение колонки сильнее
	 */
	reorderable?: boolean
}

export interface ITable extends IControl<ITableProps, TTableEvents> {
	/** Native attributes of the scrolling part, separate from the semantic root. */
	readonly scrollAttrs: TAttributes
	/** Язык таблицы — тег BCP 47, как задан; невалидный сортировка читает как `en-US` */
	locale: string
	/** Шапка закреплена у верхнего края прокрутки */
	stickyHead: boolean
	/** Как колонки без своей ширины делят место таблицы */
	columnFit: TTableColumnFit
	/** Что идёт за жестом перестановки колонки: шапка или вся колонка */
	reorderPreview: TTableReorderPreview
	/** Что идёт за протяжкой ручки ширины: колонка или призрак */
	resizePreview: TTableResizePreview
	/** Ручка ширины у колонок без своего `resizable` */
	resizable: boolean
	/** Перестановка колонок без своего `reorderable` */
	reorderable: boolean
}
