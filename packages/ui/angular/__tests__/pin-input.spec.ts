import { describe, it, expect } from 'vitest'
import { TestBed } from '@angular/core/testing'
import { TPinInput } from '@soxa-ui/core'
import { TPinInputComponent } from '@soxa-ui/angular'

describe('PinInput', () => {
	it('renders and edits the shared positional value', async () => {
		const ctrl = new TPinInput({ length: 4 })
		const fixture = TestBed.createComponent(TPinInputComponent, { inferTagName: true })
		fixture.componentRef.setInput('ctrl', ctrl)
		fixture.detectChanges()
		await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
		const root: HTMLElement = fixture.nativeElement
		const cells = root.querySelectorAll<HTMLInputElement>('.so-pin-input__cell')
		expect(cells).toHaveLength(4)
		cells[0].value = '0123'
		cells[0].dispatchEvent(new Event('input', { bubbles: true }))
		fixture.detectChanges()
		expect(ctrl.text).toBe('0123')
		expect(cells[3].value).toBe('3')
		ctrl.disabled = true
		fixture.detectChanges()
		expect(cells[0].disabled).toBe(true)
	})
})
