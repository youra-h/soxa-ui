import { afterEach, describe, expect, it, vi } from 'vitest'
import { ChangeDetectorRef, type Type } from '@angular/core'
import { By } from '@angular/platform-browser'
import { TestBed } from '@angular/core/testing'
import {
	TDateInputComponent,
	TDatePickerComponent,
	TMenuButtonComponent,
	TNumberInputComponent,
	TSelectComponent,
} from '@soxa-ui/angular'
import type { TStateSnapshot } from '@soxa-ui/setup'
import { attributesOf, TElementAttributes } from '../src/adapter/runtime/root-attributes'
import { findIn } from './mount'

afterEach(() => {
	vi.restoreAllMocks()
})

type TTemplate = { state(): TStateSnapshot }

const bindings: [string, Type<TTemplate>, string, string][] = [
	['.so-select__panel', TSelectComponent, 'panelDataset', 'dismiss_ownerAttribute'],
	['.so-number-input__input', TNumberInputComponent, 'inputAttrs', 'inputAria'],
	['.so-number-input__decrement', TNumberInputComponent, 'decrementAria', 'decrementDataset'],
	['.so-number-input__increment', TNumberInputComponent, 'incrementAria', 'incrementDataset'],
	['.so-date-input__segment', TDateInputComponent, 'attrs', 'dataset'],
	['.so-date-picker__trigger', TDatePickerComponent, 'triggerAria', 'triggerDataset'],
	['.so-date-picker__panel', TDatePickerComponent, 'panelAria', 'dismiss_ownerAttribute'],
	['.so-menu-button__trigger', TMenuButtonComponent, 'triggerAria', 'triggerDataset'],
	['.so-menu__panel', TMenuButtonComponent, 'aria', 'dismiss_ownerAttribute'],
]

describe('compiled [so-attributes] spreads', () => {
	it.each(bindings)('reuses the spread on %s', (selector, type, first, last) => {
		const fixture = TestBed.createComponent(type, { inferTagName: true })
		fixture.detectChanges()

		const component = fixture.componentInstance
		const state = component.state()
		const element: HTMLElement = fixture.debugElement.query(By.css(selector)).nativeElement
		const attributes = TElementAttributes.of(element)

		// The segment binding reads the loop variable. Keep its track key and DOM node.
		const segments =
			component instanceof TDateInputComponent ? component.state().segments : undefined
		const segment = segments?.find((part) => part.type !== 'literal')
		const source: TStateSnapshot = segment ?? state

		const spread = vi.fn(() => 'lower')
		const lower = {
			...attributesOf(source[first]),
			get 'data-priority'() {
				return spread()
			},
		}
		const original = attributesOf(source[last])
		let upper: object = { ...original, 'data-priority': 'upper', 'aria-describedby': 'hint' }
		const read = vi.fn(() => upper)
		const inputs = {
			...source,
			[first]: lower,
			get [last]() {
				return read()
			},
		}

		vi.spyOn(component, 'state').mockReturnValue(
			segments
				? { ...state, segments: segments.map((part) => (part === segment ? inputs : part)) }
				: inputs,
		)

		const view = fixture.debugElement.injector.get(ChangeDetectorRef)

		view.detectChanges()

		expect(element.getAttribute('data-priority')).toBe('upper')
		expect(element.getAttribute('aria-describedby')).toBe('hint')

		// sumLayers enumerates this independent layer once per merge on this element.
		const merge = vi.fn(() => 'probe')
		const plugins = {
			get 'data-probe'() {
				return merge()
			},
		}

		attributes.set({ plugins })
		merge.mockClear()
		spread.mockClear()
		const set = vi.spyOn(attributes, 'set')

		for (let cycle = 0; cycle < 20; cycle++) {
			read.mockClear()
			view.detectChanges()

			// A skipped OnPush view would also produce zero writes.
			expect(read).toHaveBeenCalled()
		}

		expect(spread).not.toHaveBeenCalled()
		expect(set).not.toHaveBeenCalled()
		expect(merge).not.toHaveBeenCalled()

		upper = original
		view.detectChanges()

		expect(spread).toHaveBeenCalledOnce()
		expect(set).toHaveBeenCalledOnce()
		expect(merge).toHaveBeenCalledOnce()
		expect(element.getAttribute('data-priority')).toBe('lower')
		expect(element.hasAttribute('aria-describedby')).toBe(false)

		// A new reference invalidates the cache even when all attribute values match.
		upper = { ...original }
		view.detectChanges()

		expect(spread).toHaveBeenCalledTimes(2)
		expect(set).toHaveBeenCalledTimes(2)
		expect(merge).toHaveBeenCalledTimes(2)
	})
})

it('updates and removes the spinbutton value through the public input', () => {
	const fixture = TestBed.createComponent(TNumberInputComponent, { inferTagName: true })
	fixture.componentRef.setInput('value', 12)
	fixture.detectChanges()

	const input = findIn(fixture, '.so-number-input__input', HTMLInputElement)
	expect(input.getAttribute('aria-valuenow')).toBe('12')

	fixture.componentRef.setInput('value', 34)
	fixture.detectChanges()

	expect(input.getAttribute('aria-valuenow')).toBe('34')

	fixture.componentRef.setInput('value', undefined)
	fixture.detectChanges()

	expect(input.hasAttribute('aria-valuenow')).toBe(false)
})
