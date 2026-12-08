import { describe, it, expect } from 'vitest'
import { TestBed } from '@angular/core/testing'
import { ChangeDetectionStrategy, Component } from '@angular/core'
import { TPinInput, type IPinInput } from '@soxa-ui/core'
import { TPinInputComponent, AttributesDirective } from '@soxa-ui/angular'
import {
	FieldTextDirective,
	TPinInputSurface,
	setupPinInput,
	pinInputTemplate,
	provideElevator,
} from '@soxa-ui/angular/authoring'

@Component({
	selector: 'div[authored-pin-input]',
	imports: [AttributesDirective, FieldTextDirective],
	providers: [provideElevator()],
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: pinInputTemplate,
})
export class AuthoredPinInput extends TPinInputSurface<IPinInput> {
	constructor() {
		super(setupPinInput, { strategy: 'host', sets: ['attrs', 'aria', 'dataset'] })
	}
}

describe.each([
	['ready', TPinInputComponent],
	['authoring', AuthoredPinInput],
] as const)('PinInput %s', (_name, Component) => {
	it('renders and edits the shared positional value', async () => {
		const ctrl = new TPinInput({ length: 4 })
		const fixture = TestBed.createComponent(Component, { inferTagName: true })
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
