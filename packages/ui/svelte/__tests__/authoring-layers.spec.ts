/** Tests both a Soxa setup with own markup and Soxa markup with an own setup. */

import { describe, it, expect } from 'vitest'
import { flushSync } from 'svelte'
import OwnButton from './AuthoringButton.test.svelte'
import OwnSetup from './AuthoringOwnSetup.test.svelte'
import { TButton } from '@soxa-ui/core'
import OwnAccordionSet from './AuthoringAccordionSet.test.svelte'
import { find, mount } from './mount'
import { reactiveProps } from './reactive-props.svelte'
import type { ButtonProps } from '../src/authoring'

it('reuses Button markup with an own setup and the supplied model', () => {
	const ctrl = new TButton({ text: 'Own model' })
	const props = reactiveProps<ButtonProps>({ ctrl })
	const { root } = mount(OwnSetup, props)
	expect(find(root(), '.so-button__text', HTMLElement).textContent).toBe('Own model')
	ctrl.text = 'Changed model'
	flushSync()
	expect(find(root(), '.so-button__text', HTMLElement).textContent).toBe('Changed model')
	props.disabled = true
	flushSync()
	expect(ctrl.disabled).toBe(true)
	expect(root().hasAttribute('disabled')).toBe(true)
})

describe('own markup over setupButton', () => {
	it('renders the root with Soxa classes and follows props', () => {
		const props = reactiveProps<ButtonProps>({
			text: 'Save',
			size: 'xl',
		})
		const { root } = mount(OwnButton, props)

		expect(root().tagName).toBe('BUTTON')
		expect([...root().classList]).toEqual(
			expect.arrayContaining(['so-button', 'so-button--size-xl']),
		)
		expect(find(root(), '.own-text', HTMLElement).textContent).toBe('Save')

		props.text = 'Saved'
		props.disabled = true
		flushSync()

		expect(find(root(), '.own-text', HTMLElement).textContent).toBe('Saved')
		expect(root().hasAttribute('disabled')).toBe(true)
	})
})

describe('own Accordion markup over setupAccordion and setupAccordionItem', () => {
	it('the header toggles its section through the collection', () => {
		const { root } = mount(OwnAccordionSet, {})
		const headers = () => [...root().querySelectorAll('.own-header')]
		const click = (index: number) => {
			const header = headers()[index]

			if (!(header instanceof HTMLElement)) throw new Error('no header')

			header.click()
			flushSync()
		}

		expect(root().classList.contains('so-accordion')).toBe(true)
		expect(headers()[0].getAttribute('aria-expanded')).toBe('false')

		click(0)

		expect(headers()[0].getAttribute('aria-expanded')).toBe('true')
		expect(headers()[0].getAttribute('aria-controls')).toBe(
			root().querySelectorAll('.own-panel')[0].id,
		)

		// Single mode by default: opening the second section closes the first
		click(1)

		expect(headers()[0].getAttribute('aria-expanded')).toBe('false')
		expect(headers()[1].getAttribute('aria-expanded')).toBe('true')
	})
})
