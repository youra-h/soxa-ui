import type {
	IValueControl,
	IValueControlProps,
	TValueControlVariantEvents,
} from '../../../base/value-control'
import type { TValuePayload } from '../../../../common'
import type { TSliderVariant } from '../types'

/** Start and end of one interval on the owner's scale. */
export type TSliderInterval = [number, number]

export interface ISliderItemProps extends IValueControlProps<TSliderInterval> {
	variant?: TSliderVariant
}

export type TSliderItemEvents = TValueControlVariantEvents<
	TSliderInterval,
	TSliderVariant | undefined
> & {
	/** Fires once after a pointer gesture or keyboard step that changed this interval. */
	commit: (payload: TValuePayload<TSliderInterval>) => void
}

export interface ISliderItem extends IValueControl<
	TSliderInterval,
	ISliderItemProps,
	TSliderItemEvents
> {}
