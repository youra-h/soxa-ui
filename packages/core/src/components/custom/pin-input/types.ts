import type { TThemeRegistry, TValuePayload } from '../../../common'
import type {
	IInputControl,
	IInputControlProps,
	TInputControlVariantEvents,
} from '../../base/input-control'

/** Color variants supplied by the theme for PinInput. */
export interface IPinInputVariants extends TThemeRegistry {}

export type TPinInputVariant = Extract<keyof IPinInputVariants, string>

/** ASCII character policies for editable positions. */
export type TPinInputCharacters = 'numeric' | 'alphabetic' | 'alphanumeric'

/** One character or an empty string per editable position; separators are excluded. */
export type TPinInputValue = ReadonlyArray<string>

export interface IPinInputProps extends IInputControlProps<TPinInputValue> {
	/** Color variant supplied by the active theme. */
	variant?: TPinInputVariant
	/** Positional characters; empty strings preserve unfilled cells. Invalid entries become empty and missing cells are padded. */
	value?: TPinInputValue
	/** Positive safe integer cell count without a mask. Defaults to 6; invalid lengths throw RangeError. */
	length?: number
	/** Allowed ASCII characters without a mask: numeric (0-9), alphabetic (A-Z/a-z), or alphanumeric. Defaults to numeric. */
	characters?: TPinInputCharacters
	/** Positional format: 9 accepts a digit, A a letter, * either; backslash escapes the next character. Overrides length and characters; literals are not submitted. */
	mask?: string
	/** Uses native password inputs to conceal characters. Defaults to false; the model and submitted value stay unchanged. */
	masked?: boolean
	/** Requests autocomplete="one-time-code" on the cells. Defaults to false (autocomplete="off"); this does not fetch or verify a code. */
	otp?: boolean
	/** Placeholder shown in each empty cell. Defaults to an empty string. */
	placeholder?: string
	/** ID of an external form owning the cells and hidden submitted input. Defaults to the nearest ancestor form. */
	form?: string
}

export type TPinInputEvents = TInputControlVariantEvents<
	TPinInputValue,
	TPinInputVariant | undefined
> & {
	/** Emitted after length changes, with oldValue and newValue. */
	'change:length': (payload: TValuePayload<number>) => void
	/** Emitted after characters changes, with oldValue and newValue. */
	'change:characters': (payload: TValuePayload<TPinInputCharacters>) => void
	/** Emitted after mask changes, with oldValue and newValue. */
	'change:mask': (payload: TValuePayload<string>) => void
	/** Emitted after masked changes, with oldValue and newValue. */
	'change:masked': (payload: TValuePayload<boolean>) => void
	/** Emitted after otp changes, with oldValue and newValue. */
	'change:otp': (payload: TValuePayload<boolean>) => void
	/** Emitted after placeholder changes, with oldValue and newValue. */
	'change:placeholder': (payload: TValuePayload<string>) => void
	/** Emitted after form changes, with oldValue and newValue. */
	'change:form': (payload: TValuePayload<string>) => void
	/** Effective positional value after a changed user edit fills every cell. Not emitted by assigning value. */
	complete: (value: TPinInputValue) => void
}

export interface IPinInputPart {
	/** Zero-based editable position, or -1 for a separator. */
	index: number
	/** Separator text; empty for editable cells. */
	literal: string
	/** ASCII policy for this editable position; ignored for literal separators. */
	characters: TPinInputCharacters
}

export interface IPinInput extends IInputControl<TPinInputValue, IPinInputProps, TPinInputEvents> {
	/** Positive safe integer cell count without a mask. Defaults to 6; invalid lengths throw RangeError. */
	length: number
	/** Allowed ASCII characters without a mask: numeric (0-9), alphabetic (A-Z/a-z), or alphanumeric. Defaults to numeric. */
	characters: TPinInputCharacters
	/** Positional format: 9 accepts a digit, A a letter, * either; backslash escapes the next character. Overrides length and characters; literals are not submitted. */
	mask: string
	/** Uses native password inputs to conceal characters. Defaults to false; the model and submitted value stay unchanged. */
	masked: boolean
	/** Requests autocomplete="one-time-code" on the cells. Defaults to false (autocomplete="off"); this does not fetch or verify a code. */
	otp: boolean
	/** Placeholder shown in each empty cell. Defaults to an empty string. */
	placeholder: string
	/** ID of an external form owning the cells and hidden submitted input. Defaults to the nearest ancestor form. */
	form: string
	/** Ordered editable cells and literal separators. Editable indexes address value; separator indexes are -1. */
	readonly parts: ReadonlyArray<IPinInputPart>
	/** True when at least one editable cell exists and every cell is filled. */
	readonly complete: boolean
	/** Concatenated effective value without separators or empty positions; used for form submission. */
	readonly text: string
	/** Distribute accepted text from a cell; returns the next focus index. Respects disabled and readonly. */
	write(index: number, text: string): number
	/** Clear one position without shifting others. Respects disabled and readonly; invalid indexes are ignored. */
	erase(index: number): void
	/** Programmatically clear every position, including when disabled or readonly; does not emit complete. */
	clear(): void
}
