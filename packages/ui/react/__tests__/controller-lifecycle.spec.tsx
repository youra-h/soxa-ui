import { describe, expect, it, vi } from 'vitest'
import { StrictMode, act, type ReactElement } from 'react'
import { hydrateRoot } from 'react-dom/client'
import { renderToString } from 'react-dom/server'
import {
	TButton,
	TCheckBox,
	TInput,
	TListBox,
	TListBoxItem,
	TSwitch,
	TTabs,
	TTabsItem,
} from '@soxa-ui/core'
import { Button, CheckBox, Field, Input, ListBox, Switch, Tabs } from '@soxa-ui/react'
import { find, mount, track } from './mount'
import { transition } from './lifecycle-transition'

function example<
	T extends {
		disabled: boolean
		events: { on(event: 'change:disabled', handler: () => void): void }
	},
>(
	ctrl: T,
	selector: string,
	view: (key: string, props: { ctrl: T; disabled: boolean }) => ReactElement,
) {
	const changes = vi.fn()

	ctrl.events.on('change:disabled', changes)

	return {
		render: (disabled: boolean) => view(disabled ? 'new' : 'live', { ctrl, disabled }),
		read: () => ({ disabled: ctrl.disabled, events: changes.mock.calls.length }),
		node: (container: Element) => find(container, selector, HTMLElement),
	}
}

const cases = [
	{
		name: 'Button',
		create: () =>
			example(new TButton(), 'button', (key, props) => <Button key={key} {...props} />),
	},
	{
		name: 'Input',
		create: () =>
			example(new TInput(), 'input', (key, props) => <Input key={key} {...props} />),
	},
	{
		name: 'CheckBox',
		create: () =>
			example(new TCheckBox(), 'input', (key, props) => <CheckBox key={key} {...props} />),
	},
	{
		name: 'Switch',
		create: () =>
			example(new TSwitch(), 'input', (key, props) => <Switch key={key} {...props} />),
	},
	{
		name: 'Tabs',
		create: () =>
			example(new TTabs(), '[role=tablist]', (key, props) => <Tabs key={key} {...props} />),
	},
	{
		name: 'ListBox',
		create: () =>
			example(new TListBox(), '[role=listbox]', (key, props) => (
				<ListBox key={key} {...props} />
			)),
	},
	{
		name: 'Tabs.Item',
		create: () =>
			example(new TTabsItem({ value: 'a', text: 'A' }), '[role=tab]', (key, props) => (
				<Tabs>
					<Tabs.Item key={key} {...props} />
				</Tabs>
			)),
	},
	{
		name: 'ListBox.Item',
		create: () =>
			example(new TListBoxItem({ value: 'a', text: 'A' }), '[role=option]', (key, props) => (
				<ListBox>
					<ListBox.Item key={key} {...props} />
				</ListBox>
			)),
	},
]

function disabledInDom(node: Element) {
	return node.hasAttribute('disabled') || node.getAttribute('aria-disabled') === 'true'
}

describe.each(cases)('$name with an external controller', ({ create }) => {
	it('renders disabled on the server and applies it once when hydrating the same node', () => {
		const { read, render, node } = create()

		expect(read()).toEqual({ disabled: false, events: 0 })

		const container = document.createElement('div')
		const onRecoverableError = vi.fn()

		container.innerHTML = renderToString(render(true))
		document.body.append(container)

		const original = node(container)

		expect(disabledInDom(original)).toBe(true)
		expect(read()).toEqual({ disabled: false, events: 0 })

		act(() => {
			track(hydrateRoot(container, render(true), { onRecoverableError }))
		})

		expect(onRecoverableError).not.toHaveBeenCalled()
		expect(node(container)).toBe(original)
		expect(disabledInDom(original)).toBe(true)
		expect(read()).toEqual({ disabled: true, events: 1 })
	})

	it('only an accepted replacement disables the controller and its new node', async () => {
		const { read, render, node } = create()
		let live: HTMLElement | undefined

		expect(read()).toEqual({ disabled: false, events: 0 })

		const states = await transition(render(false), render(true), (container) => {
			const element = node(container)
			live ??= element

			return { ...read(), sameNode: element === live, dom: disabledInDom(element) }
		})

		expect(states).toEqual({
			before: { sameNode: true, disabled: false, dom: false, events: 0 },
			suspended: { sameNode: true, disabled: false, dom: false, events: 0 },
			cancelled: { sameNode: true, disabled: false, dom: false, events: 0 },
			accepted: { sameNode: false, disabled: true, dom: true, events: 1 },
		})
	})
})

it('keeps the active name and text through a cancelled replacement', async () => {
	const ctrl = new TButton({ text: 'Original' })
	const changes = vi.fn()
	const bundles = vi.fn()

	ctrl.events.on('change:text', changes)
	ctrl.events.on('bundle:create', bundles)

	const states = await transition(
		<Button key="live" ctrl={ctrl} aria_label="Live" />,
		<Button key="new" ctrl={ctrl} text="Next" visible={false} aria_label="Replacement" />,
		(container) => {
			const button = find(container, 'button', HTMLElement)

			return {
				text: button.textContent,
				label: button.getAttribute('aria-label'),
				visible: ctrl.visible,
				changes: changes.mock.calls.length,
				bundles: bundles.mock.calls.length,
			}
		},
	)

	const live = { text: 'Original', label: 'Live', visible: true, changes: 0, bundles: 1 }

	expect(states).toEqual({
		before: live,
		suspended: live,
		cancelled: live,
		accepted: { text: 'Next', label: 'Replacement', visible: false, changes: 1, bundles: 2 },
	})
})

it('renders controller defaults and projected plugin inputs in the first HTML', async () => {
	const ctrl = new TButton({ text: 'Original', disabled: true })
	const bundles = vi.fn()
	ctrl.events.on('bundle:create', bundles)
	ctrl.aria.add('aria-label', 'Live')
	ctrl.attrs.add('data-consumer', 'saved')

	const server = document.createElement('div')
	server.innerHTML = renderToString(
		<Button ctrl={ctrl} tag="span" disabled={false} aria_label="Next" visible={false} />,
	)
	await Promise.resolve()

	const button = find(server, '.so-button', HTMLElement)

	expect(button.tagName).toBe('SPAN')
	expect(button.textContent).toBe('Original')
	expect(button.style.display).toBe('none')
	expect(button.hasAttribute('disabled')).toBe(false)
	expect(button.getAttribute('aria-disabled')).toBe('true')
	expect(button.getAttribute('aria-label')).toBe('Next')
	expect(button.getAttribute('data-consumer')).toBe('saved')
	expect(ctrl.aria.get('aria-label')).toBe('Live')
	expect(ctrl.tag).toBe('button')
	expect(ctrl.visible).toBe(true)
	expect(ctrl.disabled).toBe(true)
	expect(bundles).not.toHaveBeenCalled()

	expect(renderToString(<Button ctrl={ctrl} rendered={false} />)).toBe('')
	expect(ctrl.rendered).toBe(true)
})

it('reads back a veto without resending the same input on a later render', () => {
	const ctrl = new TButton()
	const veto = vi.fn()

	ctrl.events.on('change:disabled:before', (event) => {
		veto()
		event.preventDefault()
	})

	const { root, render } = mount(<Button ctrl={ctrl} disabled />)

	expect(disabledInDom(root())).toBe(false)
	expect(ctrl.disabled).toBe(false)
	expect(veto).toHaveBeenCalledTimes(1)

	render(<Button ctrl={ctrl} disabled text="Changed" />)

	expect(root().textContent).toBe('Changed')
	expect(disabledInDom(root())).toBe(false)
	expect(veto).toHaveBeenCalledTimes(1)
})

it('delivers an initial setter only once through a StrictMode replay', () => {
	const ctrl = new TButton()
	const set = vi.spyOn(ctrl, 'disabled', 'set')

	const { root } = mount(
		<StrictMode>
			<Button ctrl={ctrl} disabled />
		</StrictMode>,
	)

	expect(disabledInDom(root())).toBe(true)
	expect(set).toHaveBeenCalledTimes(1)
})

it('preserves the previous consumer veto on an accepted key change', () => {
	const ctrl = new TButton()
	const veto = vi.fn((event: { preventDefault(): void }) => event.preventDefault())
	const { render } = mount(<Button key="live" ctrl={ctrl} onHideBefore={veto} />)

	render(<Button key="next" ctrl={ctrl} visible={false} />)

	expect(veto).toHaveBeenCalledTimes(1)
	expect(ctrl.visible).toBe(true)
})

it('renders a pending field and its clear action without editing the input', () => {
	const ctrl = new TInput({ name: 'Previous', value: 'sample' })
	const change = vi.fn()

	ctrl.events.on('change:invalid', change)
	ctrl.clearAria.add('aria-label', 'Live action')

	const server = document.createElement('div')
	server.innerHTML = renderToString(
		<Field invalid error="Required">
			<Input ctrl={ctrl} name="Next" clearable />
		</Field>,
	)

	expect(find(server, 'input', HTMLElement).getAttribute('aria-invalid')).toBe('true')
	expect(find(server, '.so-input', HTMLElement).dataset['invalid']).toBe('true')
	expect(find(server, '.so-input__clear', HTMLElement).getAttribute('aria-label')).toContain(
		'Next',
	)
	expect(ctrl.name).toBe('Previous')
	expect(ctrl.invalid).toBe(false)
	expect(ctrl.clearAria.get('aria-label')).toBe('Live action')
	expect(change).not.toHaveBeenCalled()
})

it('preserves application classes alongside projected theme modifiers', () => {
	const ctrl = new TButton()
	ctrl.classes.add('custom', false)
	ctrl.classes.add(() => 'computed')

	const server = document.createElement('div')
	server.innerHTML = renderToString(<Button ctrl={ctrl} size="sm" />)

	const button = find(server, 'button', HTMLElement)

	expect(button.classList.contains('custom')).toBe(true)
	expect(button.classList.contains('computed')).toBe(true)
	expect(button.className.split(' ').filter((name) => name === 'so-button')).toHaveLength(1)
	expect(button.classList.contains('so-button--size-sm')).toBe(true)
	expect(button.classList.contains('so-button--size-normal')).toBe(false)
	expect(ctrl.size).toBe('normal')
})

it.each([true, false])(
	'keeps initial owner names and controller inputs isolated, external=%s',
	(external) => {
		const ctrl = new TTabs()
		const changes = vi.fn()
		ctrl.events.on('change:disabled', changes)

		const initial = { items: [{ value: 'a', text: 'A' }] }
		const server = document.createElement('div')
		server.innerHTML = renderToString(
			<Tabs
				ctrl={external ? ctrl : undefined}
				initial={initial}
				aria_label="Topics"
				disabled
			/>,
		)

		const tablist = find(server, '[role=tablist]', HTMLElement)

		expect(tablist.getAttribute('aria-label')).toBe('Topics')
		expect(tablist.getAttribute('aria-disabled')).toBe('true')
		expect(ctrl.disabled).toBe(false)
		expect(changes).not.toHaveBeenCalled()
	},
)

it('delivers the previous notification only for the committed replacement', async () => {
	const ctrl = new TButton()
	const hidden = vi.fn()

	const states = await transition(
		<Button key="live" ctrl={ctrl} onHide={hidden} />,
		<Button key="next" ctrl={ctrl} visible={false} />,
		() => hidden.mock.calls.length,
	)

	expect(states).toEqual({ before: 0, suspended: 0, cancelled: 0, accepted: 1 })
})
