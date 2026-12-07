/**
 * Layers of ready components from `@soxa-ui/react/authoring`: own markup over a
 * Soxa setup hook, and the Soxa markup over an own setup.
 */

import { describe, it, expect, vi } from 'vitest'
import { act, type ElementType, type ReactElement } from 'react'
import { TAlertDialog, TButton } from '@soxa-ui/core'
import { ListBox } from '@soxa-ui/react'
import { ButtonDescriptor } from '@soxa-ui/setup'
import {
	Elevate,
	renderAlertDialog,
	renderButton,
	renderCodeBlock,
	renderNumberInput,
	renderSlot,
	renderVirtual,
	toAriaProps,
	toRootProps,
	useComponent,
	useSetupAccordion,
	useSetupAccordionItem,
	useSetupAlertDialog,
	useSetupButton,
	useSetupCodeBlock,
	useSetupNumberInput,
	useSetupVirtual,
	type AccordionItemProps,
	type AccordionProps,
	type AlertDialogProps,
	type ButtonProps,
	type CodeBlockProps,
	type NumberInputProps,
	type VirtualProps,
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

function AuthoredNumberInput(props: NumberInputProps): ReactElement | null {
	return renderNumberInput(useSetupNumberInput(props), props)
}

it('keeps the form value and native control attributes in an authored NumberInput', async () => {
	const view = (value: number, disabled = false) => (
		<form>
			<AuthoredNumberInput
				value={value}
				name="quantity"
				placeholder="Quantity"
				disabled={disabled}
			/>
		</form>
	)
	const { root, render } = mount(view(12))
	await nextFrame()
	const form = root()
	if (!(form instanceof HTMLFormElement)) throw new Error('Expected the form root')
	const field = find(form, 'input.so-number-input__input', HTMLInputElement)

	expect(field.placeholder).toBe('Quantity')
	expect(field.name).toBe('')
	expect(field.value).toBe('12')
	expect(new FormData(form).get('quantity')).toBe('12')

	render(view(8))
	expect(find(form, 'input.so-number-input__input', HTMLInputElement)).toBe(field)
	expect(field.value).toBe('8')
	expect(new FormData(form).get('quantity')).toBe('8')

	render(view(8, true))
	expect(field.disabled).toBe(true)
	expect(new FormData(form).has('quantity')).toBe(false)
})

function AuthoredCodeBlock(props: CodeBlockProps): ReactElement | null {
	return renderCodeBlock(useSetupCodeBlock(props), props)
}

it('copies the current code from an authored CodeBlock', async () => {
	const clipboard = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
	const writeText = vi.fn().mockResolvedValue(undefined)
	Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })

	try {
		const { root, render } = mount(<AuthoredCodeBlock code="Initial code" />)
		await nextFrame()
		render(<AuthoredCodeBlock code="Updated code" />)
		expect(find(root(), 'code', HTMLElement).textContent).toBe('Updated code')

		await act(async () => find(root(), '.so-code-block__copy', HTMLButtonElement).click())
		expect(writeText).toHaveBeenCalledExactlyOnceWith('Updated code')
	} finally {
		if (clipboard) Object.defineProperty(navigator, 'clipboard', clipboard)
		else Reflect.deleteProperty(navigator, 'clipboard')
	}
})

function AuthoredVirtual(props: VirtualProps): ReactElement {
	return renderVirtual(useSetupVirtual(props), props)
}

it('keeps the authored Virtual window active for its projected collection', () => {
	const items = Array.from({ length: 60 }, (_, index) => ({
		value: String(index),
		text: 'Option ' + index,
	}))
	const view = (enabled: boolean) => (
		<AuthoredVirtual enabled={enabled}>
			<ListBox items={items} />
		</AuthoredVirtual>
	)
	const { root, render } = mount(view(true))
	const list = root()
	expect(list.classList.contains('so-list-box')).toBe(true)
	expect(list.querySelectorAll('.so-list-box-item')).toHaveLength(50)

	render(view(false))
	expect(root()).toBe(list)
	expect(list.querySelectorAll('.so-list-box-item')).toHaveLength(60)
})
