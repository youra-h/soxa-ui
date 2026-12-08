import type { TValuePayload } from '../../../common'
import type {
	IInputControl,
	IInputControlProps,
	TInputControlEvents,
} from '../../base/input-control'

export type TPinInputCharacters = 'numeric' | 'alphabetic' | 'alphanumeric'

export type TPinInputValue = ReadonlyArray<string>

export interface IPinInputProps extends IInputControlProps<TPinInputValue> {
	length?: number
	characters?: TPinInputCharacters
	mask?: string
	masked?: boolean
	otp?: boolean
	placeholder?: string
	form?: string
}

export type TPinInputEvents = TInputControlEvents<TPinInputValue> & {
	'change:length': (payload: TValuePayload<number>) => void
	'change:characters': (payload: TValuePayload<TPinInputCharacters>) => void
	'change:mask': (payload: TValuePayload<string>) => void
	'change:masked': (payload: TValuePayload<boolean>) => void
	'change:otp': (payload: TValuePayload<boolean>) => void
	'change:placeholder': (payload: TValuePayload<string>) => void
	'change:form': (payload: TValuePayload<string>) => void
	complete: (value: TPinInputValue) => void
}

export interface IPinInputPart {
	index: number
	literal: string
	characters: TPinInputCharacters
}

export interface IPinInput extends IInputControl<TPinInputValue, IPinInputProps, TPinInputEvents> {
	length: number
	characters: TPinInputCharacters
	mask: string
	masked: boolean
	otp: boolean
	placeholder: string
	form: string
	readonly parts: ReadonlyArray<IPinInputPart>
	readonly complete: boolean
	readonly text: string
	write(index: number, text: string): number
	erase(index: number): void
	clear(): void
}
