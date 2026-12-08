import { describe, it, expect } from 'vitest'
import { TPinInput } from '@soxa-ui/core'
import { TPinInputElement } from '@soxa-ui/webc'

describe('PinInput', () => {
	it('retains the focused cell across updates and submits one value', async () => {
		const ctrl = new TPinInput({ length: 4, name: 'code' })
		const form = document.createElement('form')
		const root = new TPinInputElement()
		root.ctrl = ctrl
		form.append(root)
		document.body.append(form)
		try {
			await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
			const first = root.querySelector<HTMLInputElement>('.so-pin-input__cell')
			if (!first) throw new Error('Missing PinInput cell')
			first.value = '0123'
			first.dispatchEvent(new Event('input', { bubbles: true }))
			await Promise.resolve()
			expect(ctrl.text).toBe('0123')
			expect(root.querySelector('.so-pin-input__cell')).toBe(first)
			expect(new FormData(form).getAll('code')).toEqual(['0123'])
			ctrl.disabled = true
			await Promise.resolve()
			expect(first.disabled).toBe(true)
		} finally {
			form.remove()
		}
	})
})
