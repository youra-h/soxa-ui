import { describe, it, expect } from 'vitest'
import { userEvent } from 'vitest/browser'
import { defineComponent, h, nextTick } from 'vue'
import { PinInput } from '@soxa-ui/vue'
import { TPinInput } from '@soxa-ui/core'
import { render } from './render'
import '@soxa-ui/theme-oren'
import '@soxa-ui/theme-burg'

describe('PinInput', () => {
	it('types through positions and applies the public gap in RTL', async () => {
		const ctrl = new TPinInput({ length: 4, name: 'code', required: true })
		const container = render(
			defineComponent({
				render: () =>
					h('form', { dir: 'rtl' }, [
						h(PinInput, {
							ctrl,
							aria_label: 'Verification code',
							style: '--so-pin-input-gap: 12px',
						}),
					]),
			}),
		)
		await nextTick()
		await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
		const cells = container.querySelectorAll<HTMLInputElement>('.so-pin-input__cell')
		await userEvent.click(cells[0])
		await userEvent.keyboard('0123')
		expect(ctrl.text).toBe('0123')
		expect(document.activeElement).toBe(cells[3])
		expect(
			cells[1].getBoundingClientRect().left - cells[0].getBoundingClientRect().right,
		).toBeCloseTo(12, 0)
		const form = container.querySelector('form')
		if (!form) throw new Error('Missing form')
		expect(new FormData(form).get('code')).toBe('0123')
		await userEvent.click(cells[1])
		await userEvent.keyboard('{Delete}')
		expect(ctrl.value).toEqual(['0', '', '2', '3'])
		expect(form.checkValidity()).toBe(false)
	})

	it.each(['burg', 'burg-dark'])('styles cells and errors in %s', async (theme) => {
		const previous = document.documentElement.getAttribute('data-so-theme')
		document.documentElement.setAttribute('data-so-theme', theme)
		try {
			const ctrl = new TPinInput({ length: 4 })
			const container = render(
				defineComponent({ render: () => h(PinInput, { ctrl, aria_label: 'PIN' }) }),
			)
			await nextTick()
			const cell = container.querySelector<HTMLInputElement>('.so-pin-input__cell')
			if (!cell) throw new Error('Missing cell')

			const before = getComputedStyle(cell).borderColor
			expect(getComputedStyle(cell).borderStyle).toBe('solid')
			expect(getComputedStyle(cell).borderWidth).toBe('1px')
			expect(getComputedStyle(cell).backgroundColor).not.toBe('rgba(0, 0, 0, 0)')
			ctrl.invalid = true
			await nextTick()
			await expect.poll(() => getComputedStyle(cell).borderColor).not.toBe(before)
		} finally {
			if (previous === null) document.documentElement.removeAttribute('data-so-theme')
			else document.documentElement.setAttribute('data-so-theme', previous)
		}
	})
})
