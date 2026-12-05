/**
 * Layers of ready components from `@soxa-ui/vue/authoring`: own markup over a
 * Soxa setup, and the Soxa markup over an own setup.
 */

import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, type SetupContext } from 'vue'
import { TButton } from '@soxa-ui/core'
import { ButtonDescriptor } from '@soxa-ui/setup'
import { Button } from '@soxa-ui/vue'
import { createVueAdapterContext, useAdapter, type ButtonProps } from '../src/authoring'
import AuthoringButton from './AuthoringButton.test.vue'
import AuthoringAccordion from './AuthoringAccordion.test.vue'
import AuthoringAccordionItem from './AuthoringAccordionItem.test.vue'

describe('own template over SetupButton', () => {
	it('renders the root with Soxa classes and follows props', async () => {
		const wrapper = mount(AuthoringButton, { props: { text: 'Save', size: 'xl' } })

		expect(wrapper.element.tagName).toBe('BUTTON')
		expect(wrapper.classes()).toEqual(
			expect.arrayContaining(['so-button', 'so-button--size-xl']),
		)
		expect(wrapper.find('.own-text').text()).toBe('Save')

		await wrapper.setProps({ text: 'Saved', disabled: true })

		expect(wrapper.find('.own-text').text()).toBe('Saved')
		expect(wrapper.attributes('disabled')).toBeDefined()
	})
})

describe('Soxa template over an own setup', () => {
	// The ready component is the template: a copy with its own `setup` keeps the render
	const OwnSetupButton = defineComponent({
		...Button,
		setup(props: ButtonProps, { emit }: SetupContext) {
			const ctrl = new TButton({ text: 'Own model' })

			return useAdapter(
				createVueAdapterContext(ButtonDescriptor(), { ctrl, props }),
				props,
				emit,
			)
		},
	})

	it('renders the Soxa markup from the own binding', async () => {
		const wrapper = mount(OwnSetupButton)

		expect(wrapper.classes()).toContain('so-button')
		expect(wrapper.find('.so-button__text').text()).toBe('Own model')

		await wrapper.setProps({ text: 'From prop' })

		expect(wrapper.find('.so-button__text').text()).toBe('From prop')
	})
})

describe('own Accordion templates over SetupAccordion and SetupAccordionItem', () => {
	const render = () =>
		mount(AuthoringAccordion, {
			attachTo: document.body,
			slots: {
				default: () => [
					h(AuthoringAccordionItem, { value: 'a', text: 'A' }, () => 'Panel A'),
					h(AuthoringAccordionItem, { value: 'b', text: 'B' }, () => 'Panel B'),
				],
			},
		})

	it('the header toggles its section through the collection', async () => {
		const wrapper = render()
		const headers = () => wrapper.findAll('.own-header')

		expect(wrapper.classes()).toContain('so-accordion')
		expect(headers()[0].attributes('aria-expanded')).toBe('false')

		await headers()[0].trigger('click')
		await nextTick()

		expect(headers()[0].attributes('aria-expanded')).toBe('true')
		expect(headers()[0].attributes('aria-controls')).toBe(
			wrapper.findAll('.own-panel')[0].attributes('id'),
		)

		// Single mode by default: opening the second section closes the first
		await headers()[1].trigger('click')
		await nextTick()

		expect(headers()[0].attributes('aria-expanded')).toBe('false')
		expect(headers()[1].attributes('aria-expanded')).toBe('true')

		wrapper.unmount()
	})
})
