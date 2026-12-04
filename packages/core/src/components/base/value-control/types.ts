import type { TComponentVariant } from '../../../common'
import type { IControl, IControlProps, TControlVariantEvents } from '../control'
import type { TChangeEvent, TValuePayload } from '../../../common'

export type TValueControlEvents<T> = TValueControlVariantEvents<T>

export type TValueControlVariantEvents<
	T,
	TVariant extends TComponentVariant | undefined = TComponentVariant | undefined,
> = TControlVariantEvents<TVariant> & {
	/** change:value */
	'change:value': (payload: TValuePayload<T>) => void
	/** Запись своего `value` — подправить или отменить (`TChangeEvent`) */
	'change:value:before': (e: TChangeEvent<T>) => void
	/** change:name */
	'change:name': (payload: TValuePayload<string>) => void
	/**
	 * change:invalid — итог ошибки сменился: записали своё или, у поля даты,
	 * значение вышло за границы
	 */
	'change:invalid': (payload: TValuePayload<boolean>) => void
}

export interface IValueControlProps<TValue> extends IControlProps {
	value?: TValue
	name?: string
}

export interface IValueControl<
	TValue,
	TProps extends IValueControlProps<TValue> = IValueControlProps<TValue>,
	TEvents extends Record<string, (...args: any) => any> = TValueControlEvents<TValue>,
> extends IControl<TProps, TEvents> {
	value: TValue
	name: string
	/**
	 * Значение не прошло проверку: `data-invalid` и `aria-invalid` — только у
	 * невалидного. Не проп: в разметке ошибку задают полю формы `Field`
	 */
	invalid: boolean
}
