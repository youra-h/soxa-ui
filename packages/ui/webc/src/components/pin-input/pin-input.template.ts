import type { IPinInput } from '@soxa-ui/core'
import type { TPinInputOutputs } from './setup.component'
import { bind, ownerAttributes, type ITemplate } from '../../adapter'

export const pinInputTemplate: ITemplate<IPinInput, unknown, TPinInputOutputs> = {
	create: (root) => {
		const hidden = root.ownerDocument.createElement('input')
		hidden.type = 'hidden'
		root.appendChild(hidden)
		return { slots: {} }
	},
	bindings: [
		bind('pin_fields', ({ root, state }) => {
			const hidden = root.querySelector<HTMLInputElement>('input[type="hidden"]')
			if (!hidden) return
			const fields = state.pin_fields ?? []
			const existing = Array.from(root.children).filter((node) => node !== hidden)
			fields.forEach((field, position) => {
				const tag = field.index < 0 ? 'SPAN' : 'INPUT'
				let node = existing[position]
				if (!node || node.tagName !== tag) {
					const next = root.ownerDocument.createElement(tag.toLowerCase())
					if (node) node.replaceWith(next)
					else root.insertBefore(next, hidden)
					node = next
				}
				node.className = field.index < 0 ? 'so-pin-input__separator' : 'so-pin-input__cell'
				ownerAttributes(node, field.attrs)
				if (node instanceof HTMLInputElement) {
					node.disabled = field.disabled
					node.readOnly = field.readonly
					node.required = field.required
					if (node.value !== field.value) node.value = field.value
				} else node.textContent = field.literal
			})
			existing.slice(fields.length).forEach((node) => node.remove())
		}),
		bind(['text', 'name', 'disabled', 'form'], ({ root, state }) => {
			const hidden = root.querySelector<HTMLInputElement>('input[type="hidden"]')
			if (!hidden) return
			hidden.name = state.name ?? ''
			hidden.value = state.text ?? ''
			hidden.disabled = state.disabled === true
			if (state.form) hidden.setAttribute('form', state.form)
			else hidden.removeAttribute('form')
		}),
	],
}
