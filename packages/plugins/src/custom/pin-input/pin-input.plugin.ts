import type { IPinInput } from '@soxa-ui/core'
import { TBasePlugin, type IPluginContext } from '../../base'
import { TElementPlugin } from '../element'
import { TIdPlugin } from '../id'
import type { IPinInputField, TPinInputPluginEvents } from './types'

/** One event path for typing, paste and keyboard navigation across all adapters. */
export class TPinInputPlugin extends TBasePlugin<IPinInput, TPinInputPluginEvents> {
	private _owner: IPinInput | null = null
	private _root: Element | null = null
	private _id: TIdPlugin | undefined
	private _mountId = ''
	private _initial: ReadonlyArray<string> = []
	private _capturedInitial = false
	private _document: Document | null = null
	private _composing = false

	private _changed = () => this.events.emit('change:fields')

	get fields(): ReadonlyArray<IPinInputField> {
		const owner = this._owner

		if (!owner) return []

		const value = owner.value

		return owner.parts.map((part): IPinInputField => ({
			index: part.index,
			literal: part.literal,
			value: value[part.index] ?? '',
			disabled: owner.disabled,
			readonly: owner.readonly,
			required: owner.required,
			attrs:
				part.index < 0
					? { 'aria-hidden': 'true' }
					: {
							id:
								part.index === 0
									? (this._id?.id ?? this._mountId)
									: `${this._mountId}-${part.index}`,
							type: owner.masked ? 'password' : 'text',
							inputmode: part.characters === 'numeric' ? 'numeric' : 'text',
							autocomplete: owner.otp ? 'one-time-code' : 'off',
							placeholder: owner.placeholder,
							form: owner.form || null,
							'aria-label': `${part.index + 1} / ${value.length}`,
							'aria-invalid': owner.invalid ? 'true' : null,
							spellcheck: 'false',
						},
		}))
	}

	override install(ctx: IPluginContext): void {
		super.install(ctx)

		this._owner = ctx.getInstance<IPinInput>()
		this._id = ctx.get(TIdPlugin)
		this._mountId = ctx.createId('pin-input')

		if (this._id) this._listenTo(this._id.events, 'change:id', this._changed)
		const owner = this._owner
		if (owner) {
			for (const event of [
				'change:value',
				'change:length',
				'change:characters',
				'change:mask',
				'change:masked',
				'change:otp',
				'change:placeholder',
				'change:disabled',
				'change:readonly',
				'change:required',
				'change:invalid',
				'change:form',
			] as const) {
				this._listenTo(owner.events, event, this._changed)
			}
		}

		const element = ctx.get(TElementPlugin)
		if (!element) return

		this._listenTo(element.events, 'ready', () => {
			this._unbind()
			this._root = element.element
			if (!this._capturedInitial) {
				this._initial = [...(this._owner?.value ?? [])]
				this._capturedInitial = true
			}
			for (const event of [
				'input',
				'keydown',
				'paste',
				'focusin',
				'compositionstart',
				'compositionend',
			])
				this._root?.addEventListener(event, this._handle, true)
			this._document = this._root?.ownerDocument ?? null
			this._document?.addEventListener('reset', this._reset, true)
		})
		this._listenTo(element.events, 'removed', () => this._unbind())
	}

	private _inputs(): HTMLInputElement[] {
		return this._root
			? Array.from(this._root.querySelectorAll<HTMLInputElement>('input.so-pin-input__cell'))
			: []
	}

	private _restore(): void {
		const values = this._owner?.value ?? []

		this._inputs().forEach((field, index) => {
			if (field.value !== values[index]) field.value = values[index] ?? ''
		})
	}

	private _focus(index: number): void {
		const inputs = this._inputs()
		const field = inputs[Math.max(0, Math.min(index, inputs.length - 1))]

		field?.focus()
		field?.select()
	}

	private _reset = (event: Event): void => {
		if (event.target !== this._inputs()[0]?.form) return

		queueMicrotask(() => {
			if (this._root && this._owner && !event.defaultPrevented) {
				this._owner.value = this._initial
				this._restore()
			}
		})
	}

	private _handle = (event: Event): void => {
		const owner = this._owner
		const inputs = this._inputs()
		const index = inputs.findIndex((field) => field === event.target)
		if (!owner || index < 0) return

		const field = inputs[index]

		if (event.type === 'focusin') {
			field.select()
			return
		}

		if (event.type === 'compositionstart') {
			this._composing = true
			return
		}

		if (event.type === 'compositionend') this._composing = false

		if (owner.disabled || (owner.readonly && event.type !== 'keydown')) {
			if (event.type === 'paste') event.preventDefault()
			this._restore()
			return
		}

		if (event.type === 'input' || event.type === 'compositionend') {
			if (this._composing || (event instanceof InputEvent && event.isComposing)) return

			const next = field.value ? owner.write(index, field.value) : (owner.erase(index), index)

			this._restore()
			this._focus(next)
		} else if (event.type === 'paste') {
			event.preventDefault()

			const next = owner.write(
				index,
				(event as ClipboardEvent).clipboardData?.getData('text') ?? '',
			)

			this._restore()
			this._focus(next)
		} else if (event instanceof KeyboardEvent && event.type === 'keydown') {
			if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return

			let next = index

			switch (event.key) {
				case 'ArrowLeft':
					next--
					break
				case 'ArrowRight':
					next++
					break
				case 'Home':
					next = 0
					break
				case 'End':
					next = inputs.length - 1
					break
				case 'Backspace':
					if (owner.readonly) return

					if (!owner.value[index]) next--
					owner.erase(Math.max(0, next))
					break
				case 'Delete':
					if (owner.readonly) return
					owner.erase(index)
					break
				default:
					return
			}

			event.preventDefault()
			this._restore()
			this._focus(next)
		}
	}

	private _unbind(): void {
		for (const event of [
			'input',
			'keydown',
			'paste',
			'focusin',
			'compositionstart',
			'compositionend',
		])
			this._root?.removeEventListener(event, this._handle, true)

		this._document?.removeEventListener('reset', this._reset, true)
		this._document = null
		this._root = null
		this._composing = false
	}

	override destroy(): void {
		this._unbind()
		this._owner = null
		this._id = undefined
		this._initial = []

		super.destroy()
	}
}
