import type { TComponentVariant } from '../../../common'
import type { TValuePayload } from '../../../common'
import type { IStylable, IStylableProps, TStylableVariantEvents } from '../stylable'

export interface IProgressProps extends IStylableProps {
	/** Сколько готово — число на шкале от `min` до `max` */
	value?: number
	/** Начало шкалы */
	min?: number
	/** Конец шкалы */
	max?: number
	/**
	 * Доля неизвестна — индикатор бежит. Флаг главнее значения, как у
	 * CheckBox: пока он стоит, доли и `aria-valuenow` нет, а `value` хранится
	 * и вернётся, когда бег снимут.
	 */
	indeterminate?: boolean
}

export type TProgressEvents = TProgressVariantEvents

export type TProgressVariantEvents<
	TVariant extends TComponentVariant | undefined = TComponentVariant | undefined,
> = TStylableVariantEvents<TVariant> & {
	/** change:value */
	'change:value': (payload: TValuePayload<number>) => void
	/** change:min */
	'change:min': (payload: TValuePayload<number>) => void
	/** change:max */
	'change:max': (payload: TValuePayload<number>) => void
	/** change:indeterminate */
	'change:indeterminate': (payload: TValuePayload<boolean>) => void
}

export interface IProgress<
	TProps extends IProgressProps = IProgressProps,
	TEvents extends Record<string, (...args: any) => any> = TProgressEvents,
> extends IStylable<TProps, TEvents> {
	/** Сколько готово */
	value: number
	/** Начало шкалы */
	min: number
	/** Конец шкалы */
	max: number
	/** Доля неизвестна — индикатор бежит, `value` при этом хранится */
	indeterminate: boolean
}
