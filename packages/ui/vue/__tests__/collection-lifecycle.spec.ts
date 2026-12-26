import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import {
	createSSRApp,
	defineComponent,
	h,
	isReactive,
	nextTick,
	ref,
	shallowRef,
	type Component,
} from 'vue'
import { renderToString } from '@vue/server-renderer'
import {
	createEngine,
	createEngineListBox,
	createEngineTabs,
	TAccordionItem,
	TBreadcrumbsItem,
	TListBox,
	TListBoxItem,
	TMenuItem,
	TRadioGroupItem,
	TSelectItem,
	TStepperItem,
	TTabs,
	TTabsItem,
	TTagsItem,
	TToggleGroupItem,
} from '@soxa-ui/core'
import {
	Accordion,
	Breadcrumbs,
	ListBox,
	Menu,
	RadioGroup,
	Select,
	Stepper,
	Tabs,
	Tags,
	ToggleGroup,
} from '@soxa-ui/vue'

const collections: ReadonlyArray<{
	name: string
	component: Component
	create: (value: string) => { rendered: boolean }
	selector: string
	open?: boolean
}> = [
	{
		name: 'Tabs',
		component: Tabs,
		create: (value) => new TTabsItem({ value, text: value }),
		selector: '[role=tab]',
	},
	{
		name: 'ListBox',
		component: ListBox,
		create: (value) => new TListBoxItem({ value, text: value }),
		selector: '[role=option]',
	},
	{
		name: 'Accordion',
		component: Accordion,
		create: (value) => new TAccordionItem({ value, text: value }),
		selector: '.so-accordion-item',
	},
	{
		name: 'Tags',
		component: Tags,
		create: (value) => new TTagsItem({ value, text: value }),
		selector: '.so-tags-item',
	},
	{
		name: 'RadioGroup',
		component: RadioGroup,
		create: (value) => new TRadioGroupItem({ value }),
		selector: '.so-radio-group-item',
	},
	{
		name: 'ToggleGroup',
		component: ToggleGroup,
		create: (value) => new TToggleGroupItem({ text: value }),
		selector: '.so-toggle-group-item',
	},
	{
		name: 'Stepper',
		component: Stepper,
		create: (value) => new TStepperItem({ value, text: value }),
		selector: '.so-stepper-item',
	},
	{
		name: 'Breadcrumbs',
		component: Breadcrumbs,
		create: (value) => new TBreadcrumbsItem({ text: value }),
		selector: '.so-breadcrumbs-item',
	},
	{
		name: 'Select',
		component: Select,
		create: (value) => new TSelectItem({ value, text: value }),
		selector: '[role=option]',
		open: true,
	},
	{
		name: 'Menu',
		component: Menu,
		create: (value) => new TMenuItem({ value, text: value }),
		selector: '[role=menuitem]',
		open: true,
	},
]

describe.each(['shallowRef', 'ref'])('mounted controllers in %s without trackBy', (kind) => {
	it.each(collections)(
		'$name keeps the same model and row across membership changes',
		async ({ component, create, selector, open }) => {
			const a = create('A')
			const b = create('B')
			const c = create('C')
			const items = kind === 'ref' ? ref([a, b]) : shallowRef([a, b])
			const engine = createEngine()
			const { batch, plain } = engine.extensions
			const host = defineComponent({
				render: () => h(component, { engine, items: items.value, ...(open && { open }) }),
			})
			const rows = () => [...document.querySelectorAll(selector)]
			const wrapper = mount(host, { attachTo: document.body })

			try {
				await nextTick()

				// A closed panel would leave both models without an item context.
				expect(rows()).toHaveLength(2)
				expect(batch.items[0]).toBe(a)
				expect(batch.items[1]).toBe(b)

				const node = rows()[1]
				const removed: object[] = []
				plain.events.on('item:removed', ({ item }) => removed.push(item))

				items.value = items.value.filter((_, index) => index === 1)
				await nextTick()

				expect(removed).toHaveLength(1)
				expect(removed[0]).toBe(a)
				expect(a.rendered).toBe(false)
				expect(batch.items[0]).toBe(b)
				expect(rows()[0]).toBe(node)

				items.value = [c, ...items.value]
				await nextTick()

				expect(rows()[1]).toBe(node)
				expect(batch.items[1]).toBe(b)

				items.value = items.value.slice().reverse()
				await nextTick()

				expect(rows()[0]).toBe(node)
				expect(batch.items[0]).toBe(b)

				items.value = [...items.value]
				await nextTick()

				expect(removed).toHaveLength(1)
				expect(b.rendered).toBe(true)
				expect(rows()[0]).toBe(node)

				const last = rows()[1]
				items.value = [items.value[1]]
				await nextTick()

				expect(removed).toHaveLength(2)
				expect(removed[1]).toBe(b)
				expect(batch.items[0]).toBe(c)
				expect(rows()[0]).toBe(last)
			} finally {
				wrapper.unmount()
			}
		},
	)
})

it('preserves active tab focus across a keyed move and still renders edits', async () => {
	const a = new TTabsItem({ value: 'a', text: 'A' })
	const b = new TTabsItem({ value: 'b', text: 'B' })
	const items = ref([a, b])
	const engine = createEngineTabs()
	const host = defineComponent({ render: () => h(Tabs, { engine, items: items.value }) })
	const wrapper = mount(host, { attachTo: document.body })

	try {
		const tab = wrapper.findAll('[role=tab]')[1].element
		if (!(tab instanceof HTMLElement)) throw new Error('Missing second tab.')

		engine.extensions.activation.activate(b)
		tab.focus()
		await nextTick()

		items.value = [items.value[1], items.value[0]]
		await nextTick()

		expect(engine.extensions.activation.activeItem).toBe(b)
		expect(document.activeElement).toBe(tab)

		items.value = [items.value[0]]
		b.text = 'Edited'
		await nextTick()

		expect(wrapper.get('[role=tab]').element).toBe(tab)
		expect(tab.textContent).toBe('Edited')
		expect(document.activeElement).toBe(tab)
	} finally {
		wrapper.unmount()
	}
})

it('keeps plain sources reactive beside a proxied model and skips an unrelated parent update', async () => {
	const b = new TTabsItem({ value: 'b', text: 'B' })
	const items = ref([{ value: 'a', text: 'A' }, b])
	const engine = createEngineTabs()
	const disabled = ref(false)
	const host = defineComponent({
		render: () => h(Tabs, { engine, items: items.value, disabled: disabled.value }),
	})
	const sources: unknown[] = []

	engine.extensions.batch.events.on('items:added', (input) => sources.push(...input))

	const wrapper = mount(host)

	try {
		const first = engine.extensions.batch.items[0]

		expect(isReactive(sources[0])).toBe(true)
		expect(sources[1]).toBe(b)

		disabled.value = true
		await nextTick()

		expect(engine.extensions.batch.items[0]).toBe(first)
		expect(sources).toHaveLength(2)

		items.value = [items.value[1], { value: 'a', text: 'Edited' }]
		await nextTick()

		expect(engine.extensions.batch.items[0]).toBe(b)
		expect(engine.extensions.batch.items[1].text).toBe('Edited')
		expect(isReactive(sources.at(-1))).toBe(true)
	} finally {
		wrapper.unmount()
	}
})

const items = [{ value: 'a', text: 'Original' }]

describe.each([
	{
		name: 'Tabs',
		component: Tabs,
		selector: '[role=tab]',
		create: () => createEngineTabs({ owner: new TTabs(), items }),
	},
	{
		name: 'ListBox',
		component: ListBox,
		selector: '[role=option]',
		create: () => createEngineListBox({ owner: new TListBox(), items }),
	},
])('$name with an external owner, without initial', ({ component, selector, create }) => {
	it('SSR displaces the live owner and leaves it displaced after a client remount', async () => {
		const engine = create()
		const owner = engine.options.get('owner')
		const item = engine.extensions.batch.items[0]
		const ownerView: Component = component
		const host = defineComponent({ render: () => h(ownerView, { engine }) })
		const live = mount(ownerView, { props: { engine, ctrl: owner } })

		try {
			expect(owner).toBeDefined()
			expect(engine.options.get('owner')).toBe(owner)
			expect(live.get(selector).text()).toBe('Original')

			const html = await renderToString(createSSRApp(host))
			const server = document.createElement('div')
			server.innerHTML = html

			const afterServer = engine.options.get('owner')

			expect(server.querySelector(selector)?.textContent).toBe('Original')
			expect(engine.extensions.batch.items[0]).toBe(item)
			expect(afterServer).toBeDefined()
			expect(afterServer).not.toBe(owner)

			const wrapper = mount(host)

			try {
				expect(wrapper.get(selector).text()).toBe('Original')
				expect(engine.options.get('owner')).toBeDefined()
				expect(engine.options.get('owner')).not.toBe(afterServer)
				expect(engine.extensions.batch.items[0]).toBe(item)
			} finally {
				wrapper.unmount()
			}

			expect(engine.options.get('owner')).toBe(afterServer)
			expect(live.get(selector).text()).toBe('Original')
		} finally {
			live.unmount()
		}
	})
})
