import type { TComponentVariant } from '../../../common'
import type { TValuePayload } from '../../../common'
import type {
	IValueControl,
	IValueControlProps,
	TValueControlVariantEvents,
} from '../value-control'

export type TInputControlEvents<T = string> = TInputControlVariantEvents<T>

export type TInputControlVariantEvents<
	T = string,
	TVariant extends TComponentVariant | undefined = TComponentVariant | undefined,
> = TValueControlVariantEvents<T, TVariant> & {
	'change:readonly': (payload: TValuePayload<boolean>) => void
	'change:required': (payload: TValuePayload<boolean>) => void
}

export interface IInputControlProps<T = string> extends IValueControlProps<T> {
	readonly?: boolean
	required?: boolean
}

export interface IInputControl<
	T,
	TProps extends IInputControlProps<T> = IInputControlProps<T>,
	TEvents extends Record<string, (...args: any) => any> = TInputControlEvents<T>,
> extends IValueControl<T, TProps, TEvents> {
	readonly: boolean
	required: boolean
}

// Backward-compatible aliases for the common text-input case
export type ITextInputControlProps = IInputControlProps<string>
export type ITextInputControl<
	TProps extends ITextInputControlProps = ITextInputControlProps,
	TEvents extends Record<string, (...args: any) => any> = TInputControlEvents<string>,
> = IInputControl<string, TProps, TEvents>
