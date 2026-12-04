import type {
	TAria,
	TAriaAttributes,
	TChangeEvent,
	TValuePayload,
	TThemeRegistry,
} from '../../../common'
import type { IStylable, IStylableProps, TStylableVariantEvents } from '../../base/stylable'

/** Color variants supplied by the theme for Alert. */
export interface IAlertVariants extends TThemeRegistry {}

export type TAlertVariant = Extract<keyof IAlertVariants, string>

/** Appearance values are supplied by the active theme. */
export interface IAlertViews extends TThemeRegistry {}

export type TAlertView = Extract<keyof IAlertViews, string>

export interface IAlertProps extends IStylableProps {
	variant?: TAlertVariant
	/** Show a dismissal button. Visibility remains controlled by show()/hide(). */
	closable?: boolean

	/** Theme-defined surface treatment; does not change message urgency. */
	view?: TAlertView
}

export type TAlertEvents = TStylableVariantEvents<TAlertVariant | undefined> & {
	'change:view': (payload: TValuePayload<TAlertView | undefined>) => void
	'change:closable:before': (event: TChangeEvent<boolean>) => void
	'change:closable': (payload: TValuePayload<boolean>) => void
	'change:closeAria': (payload: TValuePayload<TAriaAttributes>) => void
}

export interface IAlert extends IStylable<IAlertProps, TAlertEvents> {
	closable: boolean
	view: TAlertView | undefined
	readonly closeAria: TAria
}
