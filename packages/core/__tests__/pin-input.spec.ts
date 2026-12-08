import { describe, it, expect, vi } from 'vitest'
import { TPinInput } from '../src'

describe('PinInput', () => {
	it('preserves leading zeros and empty positions', () => {
		const pin = new TPinInput({ length: 4 })
		pin.write(0, '0123')

		expect(pin.value).toEqual(['0', '1', '2', '3'])

		pin.erase(1)

		expect(pin.value).toEqual(['0', '', '2', '3'])
		expect(pin.complete).toBe(false)

		pin.write(1, '4')

		expect(pin.text).toBe('0423')
	})

	it('filters characters and distributes a paste in one update', () => {
		const pin = new TPinInput({ length: 4 })
		const change = vi.fn(),
			complete = vi.fn()
		pin.events.on('change:value', change)
		pin.events.on('complete', complete)
		pin.write(0, '0x1-23 45')

		expect(pin.text).toBe('0123')
		expect(change).toHaveBeenCalledTimes(1)
		expect(complete).toHaveBeenCalledTimes(1)

		pin.write(0, '0123')

		expect(complete).toHaveBeenCalledTimes(1)
	})

	it('uses mask positions without including literals in the value', () => {
		const pin = new TPinInput({ mask: 'AA-9999' })
		pin.write(0, 'AB-0123')

		expect(pin.text).toBe('AB0123')
		expect(pin.parts.map((part) => part.literal).join('')).toBe('-')
		expect(pin.complete).toBe(true)
	})

	it('supports escaped mask literals and alphanumeric positions', () => {
		const pin = new TPinInput({ mask: '\\A-**' })

		expect(pin.parts.map((part) => part.literal).join('')).toBe('A-')
		expect(pin.value).toHaveLength(2)

		pin.write(0, 'a2')

		expect(pin.text).toBe('a2')
	})

	it('supports external writes without emitting user completion', () => {
		const pin = new TPinInput({ length: 2 })
		const complete = vi.fn()
		pin.events.on('complete', complete)
		pin.value = ['0', '1']

		expect(pin.complete).toBe(true)
		expect(complete).not.toHaveBeenCalled()

		const changed = vi.fn()
		pin.events.on('change:value', changed)
		pin.value = [...pin.value]

		expect(changed).not.toHaveBeenCalled()
	})

	it('respects disabled, readonly and cancelled value writes', () => {
		const pin = new TPinInput({ length: 2, readonly: true })
		pin.write(0, '12')

		expect(pin.text).toBe('')

		pin.readonly = false
		pin.events.on('change:value:before', (event) => event.preventDefault())
		pin.write(0, '12')

		expect(pin.text).toBe('')
	})

	it('updates the effective value when constraints change', () => {
		const pin = new TPinInput({ length: 3, characters: 'alphanumeric', value: ['A', '0', '1'] })
		pin.characters = 'numeric'

		expect(pin.value).toEqual(['', '0', '1'])

		pin.length = 2

		expect(pin.value).toEqual(['', '0'])
		expect(() => {
			pin.length = 0
		}).toThrow(RangeError)
	})
})
