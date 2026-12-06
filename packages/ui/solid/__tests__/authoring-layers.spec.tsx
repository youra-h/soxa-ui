/**
 * Layers of ready components from `@soxa-ui/solid/authoring`: own markup over a
 * Soxa setup, and the Soxa markup over an own setup.
 */

import { describe, it, expect } from 'vitest'
import { createSignal, type JSX } from 'solid-js'
import { TButton } from '@soxa-ui/core'
import { ButtonDescriptor } from '@soxa-ui/setup'
import {
	Elevate,
	Root,
	clickAction,
	createPartProps,
	createRootProps,
	createSolidAdapterContext,
	renderButton,
	renderSlot,
	setupAccordion,
	setupAccordionItem,
	setupButton,
	useAdapter,
	type AccordionItemProps,
	type AccordionProps,
	type ButtonProps,
} from '../src/authoring'
import { find, mount } from './mount'

function OwnButton(props: ButtonProps): JSX.Element {
	const binding = setupButton(props)
	const state = binding.state
	const root = createRootProps(() => ({
		state,
		sets: [state.attrs, state.aria, state.dataset],
		forward: binding.forwardProps(),
	}))

	return (
		<Root tag={state.tag} attributes={root} ref={binding.ref}>
			<em class="own-text">{state.text}</em>
		</Root>
	)
}

function OwnSetupButton(props: ButtonProps): JSX.Element {
	const adapter = createSolidAdapterContext(ButtonDescriptor(), {
		ctrl: new TButton({ text: 'Own model' }),
		props,
	})

	return renderButton(useAdapter(adapter, props), props)
}

function OwnAccordion(props: AccordionProps): JSX.Element {
	const binding = setupAccordion(props)
	const state = binding.state
	const root = createRootProps(() => ({
		state,
		sets: [state.attrs],
		forward: binding.forwardProps(),
	}))

	// Sections find their collection through the owner's elevator layer
	return (
		<Root tag="div" attributes={root} ref={binding.ref}>
			<Elevate layer={binding.layer}>{props.children}</Elevate>
		</Root>
	)
}

function OwnAccordionItem(props: AccordionItemProps): JSX.Element {
	const binding = setupAccordionItem(props)
	const state = binding.state
	const root = createRootProps(() => ({
		state,
		sets: [state.dataset, state.attrs],
		forward: binding.forwardProps(),
	}))
	const header = createPartProps(() => state.aria)
	const panel = createPartProps(() => state.contentAria)
	const toggle = clickAction(() => binding.context?.adapters.selection.toggle())

	return (
		<Root tag="section" attributes={root} ref={binding.ref}>
			<button type="button" class="own-header" {...header()} ref={toggle}>
				{state.text}
			</button>
			<div class="own-panel" {...panel()}>
				{renderSlot(props.children, { item: binding.ctrl })}
			</div>
		</Root>
	)
}

describe('own markup over setupButton', () => {
	it('renders the root with Soxa classes and follows props', () => {
		const [text, setText] = createSignal('Save')
		const { root } = mount(() => <OwnButton text={text()} size="xl" />)

		expect(root().tagName).toBe('BUTTON')
		expect([...root().classList]).toEqual(
			expect.arrayContaining(['so-button', 'so-button--size-xl']),
		)
		expect(find(root(), '.own-text', HTMLElement).textContent).toBe('Save')

		setText('Saved')

		expect(find(root(), '.own-text', HTMLElement).textContent).toBe('Saved')
	})
})

describe('renderButton over an own setup', () => {
	it('renders the Soxa markup from the own binding', () => {
		const [text, setText] = createSignal<string>()
		const { root } = mount(() => <OwnSetupButton text={text()} />)

		expect(root().classList.contains('so-button')).toBe(true)
		expect(find(root(), '.so-button__text', HTMLElement).textContent).toBe('Own model')

		setText('From prop')

		expect(find(root(), '.so-button__text', HTMLElement).textContent).toBe('From prop')
	})
})

describe('own Accordion markup over setupAccordion and setupAccordionItem', () => {
	it('the header toggles its section through the collection', () => {
		const { root } = mount(() => (
			<OwnAccordion>
				<OwnAccordionItem value="a" text="A">
					Panel A
				</OwnAccordionItem>
				<OwnAccordionItem value="b" text="B">
					Panel B
				</OwnAccordionItem>
			</OwnAccordion>
		))
		const headers = () => [...root().querySelectorAll('.own-header')]
		const click = (index: number) => {
			const header = headers()[index]

			if (!(header instanceof HTMLElement)) throw new Error('no header')

			header.click()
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
