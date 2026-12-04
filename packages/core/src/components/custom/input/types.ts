import type { TThemeRegistry } from '../../../common'
import type { TValuePayload } from '../../../common'
import type { IClearable, IClearableProps, TClearableVariantEvents } from '../../base/clearable'

/** Color variants supplied by the theme for Input. */
export interface IInputVariants extends TThemeRegistry {}

export type TInputVariant = Extract<keyof IInputVariants, string>

export interface IInputProps extends IClearableProps<string> {
	variant?: TInputVariant
	placeholder?: string
}

export type TInputEvents = TClearableVariantEvents<string, TInputVariant | undefined> & {
	'change:placeholder': (payload: TValuePayload<string>) => void
}

export interface IInput extends IClearable<string, IInputProps, TInputEvents> {
	placeholder: string
}
