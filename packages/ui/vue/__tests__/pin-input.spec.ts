import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { TPinInput } from '@soxa-ui/core'
import { PinInput } from '@soxa-ui/vue'
import { PinInputTemplate, useSetupPinInput } from '../src/authoring'

const AuthoredPinInput = { ...PinInputTemplate, setup: useSetupPinInput }

const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
describe.each([
	['ready', PinInput],
	['authoring', AuthoredPinInput],
] as const)('PinInput %s', (_name, Component) => {
	it('renders positions, native constraints and a single form value', async () => {
		const ctrl = new TPinInput({ length: 4, name: 'code', required: true })
		const form = document.createElement('form')
		document.body.append(form)
		const wrapper = mount(Component, { props: { ctrl }, attachTo: form })

		try {
			await frame()
			const cells = wrapper.findAll<HTMLInputElement>('.so-pin-input__cell')

			expect(cells).toHaveLength(4)
			expect(form.checkValidity()).toBe(false)

			await cells[0].setValue('0123')
			await nextTick()

			expect(ctrl.value).toEqual(['0', '1', '2', '3'])
			expect(new FormData(form).getAll('code')).toEqual(['0123'])
			expect(form.checkValidity()).toBe(true)

			await cells[1].trigger('keydown', { key: 'Delete' })

			expect(ctrl.value).toEqual(['0', '', '2', '3'])
			expect(form.checkValidity()).toBe(false)

			form.reset()
			await nextTick()
			await nextTick()

			expect(ctrl.text).toBe('')
		} finally {
			wrapper.unmount()
			form.remove()
		}
	})

	it('renders masks, switches password and OTP attributes, and updates from ctrl', async () => {
		const ctrl = new TPinInput({ mask: 'AA-99', masked: true, otp: true })
		const wrapper = mount(Component, { props: { ctrl } })

		try {
			expect(wrapper.findAll('.so-pin-input__cell')).toHaveLength(4)
			expect(wrapper.find('.so-pin-input__separator').text()).toBe('-')

			const first = wrapper.find<HTMLInputElement>('.so-pin-input__cell')

			expect(first.attributes('type')).toBe('password')
			expect(first.attributes('autocomplete')).toBe('one-time-code')

			ctrl.value = ['A', 'B', '0', '1']
			await nextTick()

			expect(first.element.value).toBe('A')

			ctrl.disabled = true
			await nextTick()

			expect(first.element.disabled).toBe(true)
		} finally {
			wrapper.unmount()
		}
	})

	it('restores a prop-provided initial value and follows external form association', async () => {
		const firstForm = document.createElement('form')
		firstForm.id = 'pin-form-first'
		const secondForm = document.createElement('form')
		secondForm.id = 'pin-form-second'
		document.body.append(firstForm, secondForm)
		const wrapper = mount(Component, {
			props: { length: 2, value: ['0', '1'], form: firstForm.id },
			attachTo: document.body,
		})

		try {
			await frame()
			const cells = wrapper.findAll<HTMLInputElement>('.so-pin-input__cell')
			await cells[0].setValue('23')
			firstForm.reset()
			await nextTick()
			await nextTick()

			expect(cells.map((cell) => cell.element.value)).toEqual(['0', '1'])

			await wrapper.setProps({ form: secondForm.id })
			await cells[0].setValue('45')
			firstForm.reset()
			await nextTick()

			expect(cells.map((cell) => cell.element.value)).toEqual(['4', '5'])

			const cancel = (event: Event) => event.preventDefault()
			secondForm.addEventListener('reset', cancel)
			secondForm.reset()
			await nextTick()

			expect(cells.map((cell) => cell.element.value)).toEqual(['4', '5'])

			secondForm.removeEventListener('reset', cancel)
			secondForm.reset()
			await nextTick()
			await nextTick()

			expect(cells.map((cell) => cell.element.value)).toEqual(['0', '1'])
		} finally {
			wrapper.unmount()
			firstForm.remove()
			secondForm.remove()
		}
	})

	it('handles paste, composition, navigation and readonly edits through the shared plugin', async () => {
		const ctrl = new TPinInput({ length: 4 })
		const wrapper = mount(Component, { props: { ctrl }, attachTo: document.body })

		try {
			await frame()
			const cells = wrapper.findAll<HTMLInputElement>('.so-pin-input__cell')
			await cells[0].trigger('paste', { clipboardData: { getData: () => '0-123' } })

			expect(ctrl.text).toBe('0123')
			expect(document.activeElement).toBe(cells[3].element)

			await cells[3].trigger('keydown', { key: 'Home' })

			expect(document.activeElement).toBe(cells[0].element)

			await cells[0].trigger('keydown', { key: 'ArrowRight' })

			expect(document.activeElement).toBe(cells[1].element)

			await cells[1].trigger('keydown', { key: 'Backspace' })

			expect(ctrl.value).toEqual(['0', '', '2', '3'])

			await cells[1].trigger('keydown', { key: 'Backspace' })

			expect(ctrl.value).toEqual(['', '', '2', '3'])
			expect(document.activeElement).toBe(cells[0].element)

			await cells[0].trigger('compositionstart')
			await cells[0].setValue('7')

			expect(ctrl.value[0]).toBe('')

			await cells[0].trigger('compositionend')

			expect(ctrl.value[0]).toBe('7')

			ctrl.readonly = true
			await nextTick()
			await cells[0].setValue('9')

			expect(cells[0].element.value).toBe('7')

			await cells[0].trigger('keydown', { key: 'End' })

			expect(document.activeElement).toBe(cells[3].element)

			await cells[3].trigger('keydown', { key: 'ArrowLeft' })

			expect(document.activeElement).toBe(cells[2].element)

			await cells[2].trigger('keydown', { key: 'Home' })

			expect(document.activeElement).toBe(cells[0].element)

			await cells[0].trigger('keydown', { key: 'ArrowRight' })

			expect(document.activeElement).toBe(cells[1].element)

			const before = [...ctrl.value]
			await cells[1].trigger('keydown', { key: 'Backspace' })
			await cells[2].trigger('keydown', { key: 'Delete' })
			await cells[0].trigger('paste', { clipboardData: { getData: () => '9999' } })

			expect(ctrl.value).toEqual(before)
		} finally {
			wrapper.unmount()
		}
	})
})
