import type { TValuePayload } from '../../../common'
import type { ITextable, ITextableProps, TTextableVariantEvents } from '../../base/textable'
import type { TThemeRegistry } from '../../../common'

/** Color variants supplied by the theme for Button. */
export interface IButtonVariants extends TThemeRegistry {}

export type TButtonVariant = Extract<keyof IButtonVariants, string>

/**
 * Реестр видов кнопки. Значения объявляет тема (см. `TThemeRegistry`).
 *
 * Один реестр на всё, что выглядит кнопкой: `view` у ListBox и Accordion —
 * псевдоним `TButtonView`, потому что вид списка и есть вид его строк, у Tags —
 * потому что пилюля тега и есть вид кнопки.
 */
export interface IButtonViews extends TThemeRegistry {}

export type TButtonView = Extract<keyof IButtonViews, string>

export interface IButtonProps extends ITextableProps {
	variant?: TButtonVariant
	/** Вид кнопки. Не задан — модификатора нет, и кнопка выглядит видом темы по умолчанию */
	view?: TButtonView
}

export type TButtonEvents = TTextableVariantEvents<TButtonVariant | undefined> & {
	'change:view': (payload: TValuePayload<TButtonView | undefined>) => void
}

export interface IButton<
	TProps extends IButtonProps = IButtonProps,
	TEvents extends TButtonEvents = TButtonEvents,
> extends ITextable<TProps, TEvents> {
	view: TButtonView | undefined
}
