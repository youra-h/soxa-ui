import type { TRadioGroupVariant } from '../types'
import type { TValuePayload } from '../../../../common'
import type {
	IValueControl,
	IValueControlProps,
	TValueControlVariantEvents,
} from '../../../base/value-control'
import type { IRadioGroupCollectionItemProps } from '../collection/types'
import type { TRadioGroupView } from '../types'

export type TRadioGroupItemEvents = TValueControlVariantEvents<
	string | number,
	TRadioGroupVariant | undefined
> & {
	/** change:view */
	'change:view': (payload: TValuePayload<TRadioGroupView | undefined>) => void
}

export interface IRadioGroupItemProps
	extends IValueControlProps<string | number>, IRadioGroupCollectionItemProps {
	variant?: TRadioGroupVariant
	/**
	 * Вид радио. Раздаёт его группа: при добавлении радио и при смене вида
	 * группы значение элемента перезаписывается, как `size` и `variant`.
	 */
	view?: TRadioGroupView
}

export interface IRadioGroupItem extends IValueControl<
	string | number,
	IRadioGroupItemProps,
	TRadioGroupItemEvents
> {
	/** Вид радио */
	view: TRadioGroupView | undefined
}
