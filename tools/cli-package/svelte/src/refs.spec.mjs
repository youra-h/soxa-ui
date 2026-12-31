import { expect, test } from 'vitest'
import { mount, tick, unmount } from 'svelte'
import { Button, Input, Label } from '@soxa-ui/svelte'
import { AppButton } from './AppButton.svelte'
import { AppInput } from './AppInput.svelte'
import { AppLabel } from './AppLabel.svelte'
import Refs from './Refs.svelte'

test('named exports preserve the adapter components', () => {
	expect(AppInput).toBe(Input)
	expect(AppLabel).toBe(Label)
	expect(AppButton).toBe(Button)
})

test('generated wrappers bind the root, forward props and children, and clear refs', async () => {
	const target = document.createElement('div')
	const app = mount(Refs, { target })

	try {
		await tick()

		const { input, label, button } = app.refs()
		expect(input).toBe(target.querySelector('.so-label .so-input'))
		expect(label).toBe(target.querySelector('.so-label'))
		expect(button).toBe(target.querySelector('button'))
		expect(label.contains(input)).toBe(true)
		expect(input.querySelector('input').placeholder).toBe('you@example.com')
		expect(button.disabled).toBe(true)
		expect(button.textContent).toBe('Save')

		const unbound = target.querySelector('input[aria-label="Name"]')
		expect(unbound.value).toBe('Ada')
	} finally {
		await unmount(app)
	}

	expect(app.refs()).toEqual({ input: null, label: null, button: null })
})
