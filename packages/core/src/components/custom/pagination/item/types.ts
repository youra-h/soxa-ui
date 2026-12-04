import type { TPaginationVariant } from '../types'
import type { TValuePayload } from '../../../../common'
import type {
	IValueControl,
	IValueControlProps,
	TValueControlVariantEvents,
} from '../../../base/value-control'
import type { TPaginationValue } from '../types'

export type TPaginationItemEvents = TValueControlVariantEvents<
	TPaginationValue,
	TPaginationVariant | undefined
> & {
	/** change:text */
	'change:text': (payload: TValuePayload<string>) => void
}

/**
 * Пропсы страницы. Коллекционных (`active`) среди них нет, как у дня
 * календаря: текущую страницу ставит не разметка и не данные, а значение
 * пагинации.
 */
export interface IPaginationItemProps extends IValueControlProps<TPaginationValue> {
	variant?: TPaginationVariant
	/** Текст страницы: номер в цифрах локали или текст страницы из `pages` */
	text?: string
}

export interface IPaginationItem extends IValueControl<
	TPaginationValue,
	IPaginationItemProps,
	TPaginationItemEvents
> {
	/** Текст страницы */
	text: string
}
