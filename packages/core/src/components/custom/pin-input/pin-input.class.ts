import { TInputControl } from '../../base/input-control'
import type { TDefaultValues } from '../../base/component'
import type {
	IPinInput,
	IPinInputProps,
	IPinInputPart,
	TPinInputCharacters,
	TPinInputEvents,
	TPinInputValue,
} from './types'

/** Positional code input: empty cells remain in the value when editing the middle. */
export class TPinInput
	extends TInputControl<TPinInputValue, IPinInputProps, TPinInputEvents>
	implements IPinInput
{
	static override baseClass = 'so-pin-input'
	static override defaultValues: typeof TInputControl.defaultValues &
		TDefaultValues<
			IPinInputProps,
			'length' | 'characters' | 'mask' | 'masked' | 'otp' | 'placeholder' | 'form' | 'value'
		> = {
		...TInputControl.defaultValues,
		value: [],
		length: 6,
		characters: 'numeric',
		mask: '',
		masked: false,
		otp: false,
		placeholder: '',
		form: '',
	}

	protected _length!: number
	protected _characters!: TPinInputCharacters
	protected _mask!: string
	protected _masked!: boolean
	protected _otp!: boolean
	protected _placeholder!: string
	protected _form!: string

	constructor(props: Partial<IPinInputProps> = {}) {
		super(props)

		const defaults = (new.target as typeof TPinInput).defaultValues
		this._length = this._checkLength(props.length ?? defaults.length)
		this._characters = props.characters ?? defaults.characters
		this._mask = props.mask ?? defaults.mask
		this._masked = props.masked ?? defaults.masked
		this._otp = props.otp ?? defaults.otp
		this._placeholder = props.placeholder ?? defaults.placeholder
		this._form = props.form ?? defaults.form

		this._aria.add('role', 'group')
		this._syncComplete()
	}

	private _checkLength(value: number): number {
		if (!Number.isSafeInteger(value) || value < 1)
			throw new RangeError('PinInput length must be a positive safe integer')

		return value
	}

	/** Ordered editable cells and literal separators. Editable indexes address value; separator indexes are -1. */
	get parts(): ReadonlyArray<IPinInputPart> {
		if (!this.mask)
			return Array.from({ length: this.length }, (_, index) => ({
				index,
				literal: '',
				characters: this.characters,
			}))

		const parts: IPinInputPart[] = []
		let index = 0
		let escaped = false

		for (const token of this.mask) {
			if (!escaped && token === '\\') {
				escaped = true
				continue
			}

			const characters = !escaped
				? ({ '9': 'numeric', A: 'alphabetic', '*': 'alphanumeric' } as const)[
						token as '9' | 'A' | '*'
					]
				: undefined
			parts.push({
				index: characters ? index++ : -1,
				literal: characters ? '' : token,
				characters: characters ?? this.characters,
			})
			escaped = false
		}
		if (escaped) parts.push({ index: -1, literal: '\\', characters: this.characters })

		return parts
	}

	private _accepts(value: string, characters: TPinInputCharacters): boolean {
		if (characters === 'numeric') return /^[0-9]$/.test(value)
		if (characters === 'alphabetic') return /^[A-Za-z]$/.test(value)

		return /^[A-Za-z0-9]$/.test(value)
	}

	/** Positional characters; empty strings preserve unfilled cells. Invalid entries become empty and missing cells are padded. */
	override get value(): TPinInputValue {
		return this.parts
			.filter((part) => part.index >= 0)
			.map((part) => {
				const value = this._value?.[part.index] ?? ''
				return this._accepts(value, part.characters) ? value : ''
			})
	}

	override set value(value: TPinInputValue) {
		super.value = [...value]
	}

	/** True when at least one editable cell exists and every cell is filled. */
	get complete(): boolean {
		const value = this.value
		return value.length > 0 && value.every(Boolean)
	}

	/** Concatenated effective value without separators or empty positions; used for form submission. */
	get text(): string {
		return this.value.join('')
	}

	private _syncComplete(): void {
		this._dataset.add('complete', this.complete)
	}

	protected override _valueChanged(oldValue: TPinInputValue): void {
		this._syncComplete()
		super._valueChanged(oldValue)
	}

	/** A single user edit produces at most one completion notification. */
	write(index: number, text: string): number {
		if (this.disabled || this.readonly) return index

		const parts = this.parts.filter((part) => part.index >= 0)
		const value = [...this.value]
		const before = value.join('')
		let position = Math.max(0, index)

		for (const character of text) {
			const part = parts[position]

			if (!part) break
			if (!this._accepts(character, part.characters)) continue

			value[position++] = character
		}

		this.value = value

		if (this.complete && this.text !== before) this.events.emit('complete', this.value)

		return Math.min(position, Math.max(0, parts.length - 1))
	}

	erase(index: number): void {
		if (this.disabled || this.readonly || index < 0 || index >= this.value.length) return

		const value = [...this.value]
		value[index] = ''
		this.value = value
	}

	clear(): void {
		this.value = []
	}

	/** Positive safe integer cell count without a mask. Defaults to 6; invalid lengths throw RangeError. */
	get length(): number {
		return this._length
	}

	set length(value: number) {
		value = this._checkLength(value)
		if (this._length === value) return

		const oldValue = this._length,
			before = this.value

		this._length = value

		this._valueChanged(before)
		this.events.emit('change:length', { oldValue, newValue: value })
	}

	/** Allowed ASCII characters without a mask: numeric (0-9), alphabetic (A-Z/a-z), or alphanumeric. Defaults to numeric. */
	get characters(): TPinInputCharacters {
		return this._characters
	}

	set characters(value: TPinInputCharacters) {
		if (this._characters === value) return

		const oldValue = this._characters,
			before = this.value

		this._characters = value

		this._valueChanged(before)
		this.events.emit('change:characters', { oldValue, newValue: value })
	}

	/** Positional format: 9 accepts a digit, A a letter, * either; backslash escapes the next character. Overrides length and characters; literals are not submitted. */
	get mask(): string {
		return this._mask
	}

	set mask(value: string) {
		if (this._mask === value) return

		const oldValue = this._mask,
			before = this.value

		this._mask = value

		this._valueChanged(before)
		this.events.emit('change:mask', { oldValue, newValue: value })
	}

	/** Uses native password inputs to conceal characters. Defaults to false; the model and submitted value stay unchanged. */
	get masked(): boolean {
		return this._masked
	}

	set masked(value: boolean) {
		if (this._masked === value) return

		const oldValue = this._masked
		this._masked = value

		this.events.emit('change:masked', { oldValue, newValue: value })
	}

	/** Requests autocomplete="one-time-code" on the cells. Defaults to false (autocomplete="off"); this does not fetch or verify a code. */
	get otp(): boolean {
		return this._otp
	}

	set otp(value: boolean) {
		if (this._otp === value) return

		const oldValue = this._otp
		this._otp = value

		this.events.emit('change:otp', { oldValue, newValue: value })
	}

	/** Placeholder shown in each empty cell. Defaults to an empty string. */
	get placeholder(): string {
		return this._placeholder
	}

	set placeholder(value: string) {
		if (this._placeholder === value) return

		const oldValue = this._placeholder
		this._placeholder = value

		this.events.emit('change:placeholder', { oldValue, newValue: value })
	}

	/** ID of an external form owning the cells and hidden submitted input. Defaults to the nearest ancestor form. */
	get form(): string {
		return this._form
	}

	set form(value: string) {
		if (this._form === value) return

		const oldValue = this._form
		this._form = value

		this.events.emit('change:form', { oldValue, newValue: value })
	}

	override getProps(): IPinInputProps {
		return {
			...super.getProps(),
			length: this.length,
			characters: this.characters,
			mask: this.mask,
			masked: this.masked,
			otp: this.otp,
			placeholder: this.placeholder,
			form: this.form,
		}
	}
}
