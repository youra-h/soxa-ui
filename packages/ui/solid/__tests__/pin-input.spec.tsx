import { describe, it, expect } from 'vitest'

import { TPinInput } from '@soxa-ui/core'
import { PinInput } from '@soxa-ui/solid'
import {
	setupPinInput,
	renderPinInput,
	type PinInputProps,
	type TPinInputBinding,
} from '../src/authoring'
import { mount, nextFrame } from './mount'

function AuthoredPinInput(props: PinInputProps) {
	const binding: TPinInputBinding = setupPinInput(props)

	return renderPinInput(binding)
}

describe.each([
	['ready', PinInput],
	['authoring', AuthoredPinInput],
] as const)('PinInput %s', (_name, Component) => {
	it('distributes input, retains empty positions, and follows external state', async () => {
		const ctrl = new TPinInput({ length: 4, name: 'code' })
		const root = mount(() => <Component ctrl={ctrl} />).root()
		await nextFrame()
		const cells = root.querySelectorAll<HTMLInputElement>('.so-pin-input__cell')
		expect(cells).toHaveLength(4)

		cells[0].value = '0123'
		cells[0].dispatchEvent(new Event('input', { bubbles: true }))

		expect(ctrl.value).toEqual(['0', '1', '2', '3'])
		expect(cells[3].value).toBe('3')

		cells[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }))

		expect(ctrl.value).toEqual(['0', '', '2', '3'])

		ctrl.disabled = true
		ctrl.value = ['4', '3', '2', '1']

		expect(cells[0].value).toBe('4')
		expect(cells[0].disabled).toBe(true)
	})
})
