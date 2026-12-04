import type { TSelectVariant } from '../types'
import type {
	IValueControl,
	IValueControlProps,
	TValueControlVariantEvents,
} from '../../../base/value-control'
import type { TChangeEvent, TValuePayload } from '../../../../common'
import type { ISelectCollectionItemProps } from '../collection/types'

export type TSelectItemEvents = TValueControlVariantEvents<
	string | number,
	TSelectVariant | undefined
> & {
	/** change:text */
	'change:text': (payload: TValuePayload<string>) => void
	/** Запись своего `text` — подправить или отменить (`TChangeEvent`) */
	'change:text:before': (e: TChangeEvent<string>) => void
}

export interface ISelectItemProps
	extends IValueControlProps<string | number>, ISelectCollectionItemProps {
	variant?: TSelectVariant
	/** Текст опции — то, что видно в списке и попадает в поле после выбора */
	text?: string
}

export interface ISelectItem<
	TProps extends ISelectItemProps = ISelectItemProps,
	TEvents extends TSelectItemEvents = TSelectItemEvents,
> extends IValueControl<string | number, TProps, TEvents> {
	/** Текст опции */
	text: string
}
