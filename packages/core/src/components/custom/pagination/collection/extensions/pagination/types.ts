import type { TValuePayload } from '../../../../../../common'
import type { IExtension } from '../../../../../base/collection'
import type { IPaginationItem } from '../../../item/types'
import type { IPagination, TPaginationValue } from '../../../types'
import type { TPaginationPickerView } from '../../../picker'

export type { TPaginationPickerView } from '../../../picker'

/** Страница окна — элемент коллекции. Ключ — `uid` страницы. */
export type TPaginationItemCell = {
	readonly kind: 'item'
	readonly key: number
	readonly item: IPaginationItem
}

/**
 * A gap between shown pages. Its picker displays the pages at the skipped positions.
 *
 * Ключ — от страницы, перед которой он стоит: её `uid` с минусом, как у
 * распорки рисования коллекции. С ключами страниц (их `uid`, от единицы) он
 * не совпадает, а за пропуском страница есть всегда — последняя видна
 * всегда.
 */
export type TPaginationEllipsisCell = {
	readonly kind: 'ellipsis'
	readonly key: number
	readonly picker?: TPaginationPickerView
}

/** Место окна пагинации по порядку: страница или пропуск. */
export type TPaginationCell = TPaginationItemCell | TPaginationEllipsisCell

export type TPaginationExtensionEvents = {
	'picker:choose': (value: TPaginationValue) => void
	/** Сменилось окно: страницы или пропуски между ними */
	'change:cells': (payload: TValuePayload<ReadonlyArray<TPaginationCell>>) => void
}

/** Контракт расширения пагинации. */
export interface IPaginationExtension extends IExtension<
	IPaginationItem,
	TPaginationExtensionEvents
> {
	/**
	 * Окно по порядку: первая страница, середина вокруг текущей, последняя и
	 * пропуски на месте пропущенных. Пагинации нет — окна тоже
	 */
	readonly cells: ReadonlyArray<TPaginationCell>
}

/** Опции движка пагинации: пагинация приходит и уходит после сборки. */
export type TPaginationEngineOptions = {
	owner: IPagination
}
