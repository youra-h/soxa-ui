import { describe, expect, it } from 'vitest'
import { act } from 'react'
import { renderToString } from 'react-dom/server'
import {
	createEngine,
	createEngineListBox,
	createEngineTabs,
	TListBox,
	TTabs,
	TTabsItem,
} from '@soxa-ui/core'
import { ListBox, Tabs } from '@soxa-ui/react'
import { Example, initial } from './initial-collection.helpers'
import { transition } from './lifecycle-transition'
import { mount } from './mount'

it('keeps the active controller and its node when a sibling leaves or moves', () => {
	const a = new TTabsItem({ value: 'a', text: 'A' })
	const b = new TTabsItem({ value: 'b', text: 'B' })
	const engine = createEngineTabs()
	const view = mount(<Tabs engine={engine} items={[a, b]} />)
	const tab = view.container.querySelectorAll<HTMLElement>('[role=tab]')[1]

	act(() => {
		engine.extensions.activation.activate(b)
		tab.focus()
	})

	view.render(<Tabs engine={engine} items={[b, a]} />)
	view.render(<Tabs engine={engine} items={[b]} />)
	act(() => {
		b.text = 'Edited'
	})

	expect(engine.extensions.activation.activeItem).toBe(b)
	expect(view.container.querySelector('[role=tab]')).toBe(tab)
	expect(tab.textContent).toBe('Edited')
	expect(document.activeElement).toBe(tab)
	expect(a.rendered).toBe(false)
})

const items = [{ value: 'a', text: 'Original' }]
const next = [{ value: 'b', text: 'Replacement' }]

describe.each([
	{
		name: 'Tabs',
		Component: Tabs,
		selector: '[role=tab]',
		create: () => createEngineTabs({ owner: new TTabs(), items }),
	},
	{
		name: 'ListBox',
		Component: ListBox,
		selector: '[role=option]',
		create: () => createEngineListBox({ owner: new TListBox(), items }),
	},
])('$name with an external engine', ({ Component, selector, create }) => {
	function rows(container: Element) {
		return [...container.querySelectorAll(selector)].map((node) => node.textContent)
	}

	function readyEngine() {
		const engine = create()
		const { batch, plain } = engine.extensions
		const original = batch.items[0]
		const owner = engine.options.get('owner')
		const events: string[] = []

		plain.events.on('item:removed', ({ item }) => events.push('remove ' + item.value))
		plain.events.on('item:added', ({ item }) => events.push('add ' + item.value))

		expect(original.value).toBe('a')
		expect(owner).toBeDefined()

		return {
			view: <Component engine={engine} items={next} />,
			read: () => ({
				original: batch.items[0] === original,
				values: batch.items.map((item) => item.value),
				owner: engine.options.get('owner') === owner,
				events: [...events],
			}),
		}
	}

	function plainEngine() {
		const source = { value: 'a', text: 'Original' }
		const engine = createEngine<typeof source>({ items: [source] })
		const { batch } = engine.extensions

		return {
			view: <Component engine={engine} />,
			read: () => ({
				original: batch.items[0] === source,
				factory: 'factory' in engine.extensions,
			}),
		}
	}

	// Stage B should keep the pre-render snapshots until the client accepts the new owner.
	const before = { original: true, owner: true, values: ['a'], events: [] }
	const replaced = { original: false, owner: true, values: ['b'], events: ['remove a', 'add b'] }
	const plain = { original: true, factory: false }
	const converted = { original: false, factory: true }

	it('SSR replaces the original model and emits composition events', () => {
		const { view, read } = readyEngine()
		expect(read()).toEqual(before)

		const html = renderToString(view)
		const server = document.createElement('div')
		server.innerHTML = html

		expect(rows(server)).toEqual(['Replacement'])
		expect(read()).toEqual(replaced)
	})

	it('SSR installs a factory and replaces a plain source object', () => {
		const { view, read } = plainEngine()
		expect(read()).toEqual(plain)

		const html = renderToString(view)
		const server = document.createElement('div')
		server.innerHTML = html

		expect(rows(server)).toEqual(['Original'])
		expect(read()).toEqual(converted)
	})

	it('applies new items during the transition and again at acceptance', async () => {
		const { view, read } = readyEngine()

		const states = await transition(<p>Current</p>, view, (container) => ({
			...read(),
			rows: rows(container),
		}))

		expect(states).toEqual({
			before: { ...before, rows: [] },
			suspended: { ...replaced, rows: [] },
			cancelled: { ...replaced, rows: [] },
			accepted: {
				...replaced,
				owner: false,
				events: ['remove a', 'add b', 'remove b', 'add b'],
				rows: ['Replacement'],
			},
		})
	})

	it('keeps the factory and loses the plain source after cancellation', async () => {
		const { view, read } = plainEngine()

		const states = await transition(<p>Current</p>, view, (container) => ({
			...read(),
			rows: rows(container),
		}))

		expect(states).toEqual({
			before: { ...plain, rows: [] },
			suspended: { ...converted, rows: [] },
			cancelled: { ...converted, rows: [] },
			accepted: { ...converted, rows: ['Original'] },
		})
	})
})

it('prepared Tabs preserve the original owner and models until acceptance', async () => {
	const owner = new TTabs()
	const engine = createEngineTabs({ owner, items: initial.items })
	const { batch, plain } = engine.extensions
	const models = [...batch.items]
	const events: string[] = []

	plain.events.on('item:removed', () => events.push('remove'))
	plain.events.on('item:added', () => events.push('add'))

	const states = await transition(<p>Current</p>, <Example engine={engine} />, (container) => {
		expect(batch.items).toHaveLength(models.length)
		models.forEach((item, index) => expect(batch.items[index]).toBe(item))
		expect(events).toEqual([])

		return {
			owner: engine.options.get('owner') === owner,
			panel: container.querySelector('[role=tabpanel]')?.textContent ?? null,
		}
	})

	const before = { owner: true, panel: null }

	expect(states).toEqual({
		before,
		suspended: before,
		cancelled: before,
		accepted: { owner: false, panel: 'Panel B' },
	})
})
