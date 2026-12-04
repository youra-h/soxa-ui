import type { TChangeEvent, TValuePayload, TThemeRegistry } from '../../../common'
import type { IStylable, IStylableProps, TStylableVariantEvents } from '../../base/stylable'

/** Color variants supplied by the theme for Badge. */
export interface IBadgeVariants extends TThemeRegistry {}

export type TBadgeVariant = Extract<keyof IBadgeVariants, string>

/** Appearance values are supplied by the active theme. */
export interface IBadgeViews extends TThemeRegistry {}

export type TBadgeView = Extract<keyof IBadgeViews, string>

export interface IBadgeProps extends IStylableProps {
	variant?: TBadgeVariant
	/** Label or numeric count. Numeric strings are displayed unchanged. */
	value?: string | number

	/** Numeric display limit; the stored value remains unchanged. */
	max?: number

	/** Display a dot while retaining the value. */
	dot?: boolean

	view?: TBadgeView
}

export type TBadgeEvents = TStylableVariantEvents<TBadgeVariant | undefined> & {
	'change:value': (payload: TValuePayload<string | number>) => void
	'change:value:before': (event: TChangeEvent<string | number>) => void
	'change:max': (payload: TValuePayload<number>) => void
	'change:dot': (payload: TValuePayload<boolean>) => void
	'change:view': (payload: TValuePayload<TBadgeView | undefined>) => void
}

export interface IBadge extends IStylable<IBadgeProps, TBadgeEvents> {
	value: string | number
	max: number
	dot: boolean
	view: TBadgeView | undefined

	readonly displayValue: string
}
