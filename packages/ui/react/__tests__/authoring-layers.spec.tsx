/**
 * Layers of ready components from `@soxa-ui/react/authoring`: own markup over a
 * Soxa setup hook, and the Soxa markup over an own setup.
 */

import { describe, it, expect } from 'vitest'
import { act, type ElementType, type ReactElement } from 'react'
import { TAlertDialog, TButton } from '@soxa-ui/core'
import { ButtonDescriptor } from '@soxa-ui/setup'
import {
	Elevate,
	renderAlertDialog,
	renderButton,
	renderSlot,
	toAriaProps,
	toRootProps,
	useComponent,
	useSetupAccordion,
	useSetupAccordionItem,
	useSetupAlertDialog,
	useSetupButton,
	type AccordionItemProps,
	type AccordionProps,
	type AlertDialogProps,
	type ButtonProps,
} from '../src/authoring'
import { find, mount, nextFrame } from './mount'

function OwnButton(props: ButtonProps): ReactElement | null {
	const { ref, forwardProps, state } = useSetupButton(props)

	if (!state.rendered) return null

	const Tag = state.tag as ElementType

	return (
		<Tag {...toRootProps(ref, state, [state.attrs, state.aria, state.dataset], forwardProps)}>
			<em className="own-text">{state.text}</em>
		</Tag>
	)
}

function OwnSetupButton(props: ButtonProps): ReactElement | null {
	const binding = useComponent(
		(create) => create(ButtonDescriptor(), { ctrl: new TButton({ text: 'Own model' }), props }),
		props,
	)

	return renderButton(binding, props)
}

function OwnAccordion(props: AccordionProps): ReactElement | null {
	const { ref, forwardProps, state, layer } = useSetupAccordion(props)

	if (!state.rendered) return null

	// Sections find their collection through the owner's elevator layer
	return (
		<div {...toRootProps(ref, state, [state.attrs], forwardProps)}>
			<Elevate layer={layer}>{props.children}</Elevate>
		</div>
	)
}

function OwnAccordionItem(props: AccordionItemProps): ReactElement | null {
	const { ref, forwardProps, state, ctrl, toggle } = useSetupAccordionItem(props)

	if (!state.rendered) return null

	return (
		<section {...toRootProps(ref, state, [state.dataset, state.attrs], forwardProps)}>
			<button type="button" className="own-header" {...toAriaProps(state.aria)} ref={toggle}>
				{state.text}
			</button>
			<div className="own-panel" {...toAriaProps(state.contentAria)}>
				{renderSlot(props.children, { item: ctrl })}
			</div>
		</section>
	)
}

describe('own markup over useSetupButton', () => {
	it('renders the root with Soxa classes and follows props', () => {
		const { root, render } = mount(<OwnButton text="Save" size="xl" />)

		expect(root().tagName).toBe('BUTTON')
		expect([...root().classList]).toEqual(
			expect.arrayContaining(['so-button', 'so-button--size-xl']),
		)
		expect(find(root(), '.own-text', HTMLElement).textContent).toBe('Save')

		render(<OwnButton text="Saved" disabled />)

		expect(find(root(), '.own-text', HTMLElement).textContent).toBe('Saved')
		expect(root().hasAttribute('disabled')).toBe(true)
	})
})

describe('renderButton over an own setup', () => {
	it('renders the Soxa markup from the own binding', () => {
		const { root, render } = mount(<OwnSetupButton />)

		expect(root().classList.contains('so-button')).toBe(true)
		expect(find(root(), '.so-button__text', HTMLElement).textContent).toBe('Own model')

		render(<OwnSetupButton text="From prop" />)

		expect(find(root(), '.so-button__text', HTMLElement).textContent).toBe('From prop')
	})
})

describe('own Accordion markup over useSetupAccordion and useSetupAccordionItem', () => {
	it('the header toggles its section through the collection', () => {
		const { root } = mount(
			<OwnAccordion>
				<OwnAccordionItem value="a" text="A">
					Panel A
				</OwnAccordionItem>
				<OwnAccordionItem value="b" text="B">
					Panel B
				</OwnAccordionItem>
			</OwnAccordion>,
		)
		const headers = () => [...root().querySelectorAll('.own-header')]
		const click = (index: number) => {
			const header = headers()[index]

			if (!(header instanceof HTMLElement)) throw new Error('no header')

			act(() => header.click())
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

function AuthoredAlertDialog(props: AlertDialogProps): ReactElement | null {
	return renderAlertDialog(useSetupAlertDialog(props), props)
}

it('reuses the AlertDialog presentation with live props, focus and a confirm action', async () => {
	const ctrl = new TAlertDialog()
	const confirmations: string[] = []
	const onConfirm = () => confirmations.push('confirm')
	const view = (title: string) => (
		<>
			<button type="button" className="origin">
				Open
			</button>
			<AuthoredAlertDialog ctrl={ctrl} title={title} onConfirm={onConfirm} />
		</>
	)
	const { container, render } = mount(view('Initial alert'))
	const origin = find(container, '.origin', HTMLButtonElement)

	act(() => {
		origin.focus()
		ctrl.visible = true
	})
	await nextFrame()
	await nextFrame()
	const dialog = find(document, '[role="alertdialog"]', HTMLElement)
	expect(dialog.querySelector('h2')?.textContent).toBe('Initial alert')
	expect(document.activeElement).toBe(dialog.querySelector('.so-alert-dialog__cancel'))

	render(view('Updated alert'))
	expect(find(document, '[role="alertdialog"]', HTMLElement)).toBe(dialog)
	expect(dialog.querySelector('h2')?.textContent).toBe('Updated alert')

	act(() => find(dialog, '.so-alert-dialog__action', HTMLButtonElement).click())
	expect(confirmations).toEqual(['confirm'])
	expect(ctrl.visible).toBe(false)
	await nextFrame()
	expect(document.activeElement).toBe(origin)
})
