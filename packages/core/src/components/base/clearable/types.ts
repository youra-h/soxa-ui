import type { TComponentVariant } from '../../../common'
import type { TValuePayload } from '../../../common'
import type {
	IInputControl,
	IInputControlProps,
	TInputControlVariantEvents,
} from '../input-control'
import type { TAria, TAriaAttributes } from '../../../common'

export interface IClearableProps<T = string> extends IInputControlProps<T> {
	/** Показывать ли кнопку очистки значения */
	clearable?: boolean
}

export type TClearableEvents<T = string> = TClearableVariantEvents<T>

export type TClearableVariantEvents<
	T = string,
	TVariant extends TComponentVariant | undefined = TComponentVariant | undefined,
> = TInputControlVariantEvents<T, TVariant> & {
	/** change:clearable */
	'change:clearable': (payload: TValuePayload<boolean>) => void
	/** change:clearAria — набор атрибутов кнопки очистки изменился */
	'change:clearAria': (payload: TValuePayload<TAriaAttributes>) => void
	/**
	 * clear — поле очистили (`clear`): шаг очистки поля уже сделан. Приходит
	 * всегда, даже у пустого поля: владелец поля очищает своё — Select снимает
	 * выбор, хотя в `multiple` его поле пусто и при выбранных тегах.
	 */
	clear: () => void
}

export interface IClearable<
	T,
	TProps extends IClearableProps<T> = IClearableProps<T>,
	TEvents extends Record<string, (...args: any) => any> = TClearableEvents<T>,
> extends IInputControl<T, TProps, TEvents> {
	/** Показывать ли кнопку очистки значения */
	clearable: boolean
	/** Атрибуты кнопки очистки: имя с именем поля от локали пишет плагин имён */
	readonly clearAria: TAria
	/**
	 * Очистить поле и сообщить об этом событием `clear`. Привязана к
	 * инстансу: разметка отдаёт её в scope слота `clear`, и своя кнопка зовёт
	 * её голой функцией.
	 */
	readonly clear: () => void
}
