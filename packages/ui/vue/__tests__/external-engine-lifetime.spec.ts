/**
 * Монтирование над движком и владельцем снаружи ничего не оставляет на их шинах.
 *
 * Движок и `ctrl`, переданные снаружи, живут дольше монтирования. Раньше фасад
 * коллекции подписывался на расширения движка (`relayAll`) в конструкторе и не
 * отписывался никогда: с каждым монтированием на движке прибавлялось по
 * перехватчику на расширение, во всех адаптерах. Теперь проброс держит
 * источник, только пока цель слушают (`TEvented`), и фасад уходит с движка
 * вместе со своими подписчиками — обменом адаптера.
 *
 * Привязка владельца к движку — тоже одно монтирование: перенесённый к другому
 * родителю за одну перерисовку компонент сохраняет владельца, хотя прежнее
 * монтирование снимается уже после того, как принято новое. Без `ctrl` у
 * нового монтирования свой владелец, и привязку оно забирает у прежнего,
 * которое в этот момент ещё держит движок.
 */

import { describe, it, expect, afterEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createSSRApp, defineComponent, h, nextTick, ref, type Component } from 'vue'
import { renderToString } from '@vue/server-renderer'
import {
	TBreadcrumbs,
	TButton,
	TEvented,
	TListBox,
	TTabs,
	TTags,
	createEngineBreadcrumbs,
	createEngineListBox,
	createEngineTabs,
	createEngineTags,
} from '@soxa-ui/core'
import type { TListBoxCollection } from '@soxa-ui/core'
import { Breadcrumbs, Button, ListBox, Tabs, Tags } from '@soxa-ui/vue'

const ITEMS = [
	{ value: 'a', text: 'Первый' },
	{ value: 'b', text: 'Второй' },
]

afterEach(() => {
	document.body.innerHTML = ''
	vi.restoreAllMocks()
})

/** Reports subscriptions and middleware still active since tracking began. */
function watchBuses(buses: readonly TEvented<any>[]): () => string[] {
	const live = new Map<string, number>()
	const keys = new Map<unknown, Map<string, string>>()
	let next = 0
	const keyOf = (handler: unknown, event: string): string => {
		const byEvent = keys.get(handler) ?? new Map<string, string>()
		const key = byEvent.get(event) ?? `${event}#${next++}`

		byEvent.set(event, key)
		keys.set(handler, byEvent)

		return key
	}
	const count = (key: string, delta: number) => {
		const value = (live.get(key) ?? 0) + delta

		if (value > 0) live.set(key, value)
		else live.delete(key)
	}

	for (const bus of buses) {
		const on = bus.on.bind(bus)
		const off = bus.off.bind(bus)
		const original = bus.use.bind(bus)
		const listen = bus.listen.bind(bus)
		const unlisten = bus.unlisten.bind(bus)

		vi.spyOn(bus, 'listen').mockImplementation((handler) => {
			count(keyOf(handler, 'listen'), 1)
			listen(handler)
		})
		vi.spyOn(bus, 'unlisten').mockImplementation((handler) => {
			count(keyOf(handler, 'listen'), -1)
			unlisten(handler)
		})

		vi.spyOn(bus, 'on').mockImplementation((event, handler) => {
			count(keyOf(handler, String(event)), 1)
			on(event, handler)
		})
		vi.spyOn(bus, 'off').mockImplementation((event, handler) => {
			count(keyOf(handler, String(event)), -1)
			off(event, handler)
		})
		vi.spyOn(bus, 'use').mockImplementation((middleware) => {
			const key = `use#${next++}`
			const release = original(middleware)

			count(key, 1)

			return () => {
				count(key, -1)
				release()
			}
		})
	}

	return () => [...live.keys()].map((key) => key.replace(/#\d+$/, ''))
}

describe('ListBox над движком и владельцем снаружи', () => {
	it('после нескольких монтирований на шинах владельца и движка ничего', async () => {
		const owner = new TListBox()
		const engine = createEngineListBox({ owner, items: ITEMS })
		const extensions = Object.values(engine.extensions).flatMap((extension) =>
			extension ? [extension.events] : [],
		)
		const live = watchBuses([owner.events, engine.events, ...extensions])

		for (let i = 0; i < 3; i++) {
			const wrapper = mount(ListBox, {
				props: { ctrl: owner, engine },
				attachTo: document.body,
			})

			await nextTick()

			// Смонтирован по-настоящему: элементы на месте
			expect(wrapper.findAll('.so-list-box-item')).toHaveLength(ITEMS.length)

			wrapper.unmount()
		}

		expect(live()).toEqual([])
	})

	/**
	 * Перенос к другому родителю за одну перерисовку — ветки `v-if`/`v-else` с
	 * разными обёртками. Новый ListBox Vue монтирует раньше, чем снимает
	 * прежний: `setup()` нового принимает компонент и привязывает владельца, а
	 * `onUnmounted` прежнего идёт после прохода перерисовки. Привязку снимает
	 * только её держатель — фасад последнего монтирования.
	 */
	it('перенос между родителями за одну перерисовку: владелец на месте, после снятия на шинах ничего', async () => {
		const owner = new TListBox()
		const engine = createEngineListBox({ items: ITEMS })
		const extensions = Object.values(engine.extensions).flatMap((extension) =>
			extension ? [extension.events] : [],
		)
		const live = watchBuses([owner.events, engine.events, ...extensions])
		const first = ref(true)
		const Host = defineComponent({
			components: { ListBox },
			setup: () => ({ first, owner, engine }),
			template: `
				<div v-if="first" class="so-test-first"><ListBox :ctrl="owner" :engine="engine" /></div>
				<section v-else class="so-test-second"><ListBox :ctrl="owner" :engine="engine" /></section>
			`,
		})
		const disabled = () =>
			[...document.querySelectorAll('.so-list-box-item')].map((item) =>
				item.getAttribute('data-disabled'),
			)
		const wrapper = mount(Host, { attachTo: document.body })

		await nextTick()

		expect(engine.options.get('owner')).toBe(owner)

		first.value = false
		await nextTick()

		// Перенесён: прежний снят, новый — в другой обёртке
		expect(document.querySelector('.so-test-first')).toBeNull()
		expect(document.querySelectorAll('.so-test-second .so-list-box-item')).toHaveLength(
			ITEMS.length,
		)
		expect(engine.options.get('owner')).toBe(owner)

		// Подписки на владельца живы: его `disabled` доходит до элементов
		owner.disabled = true
		await nextTick()

		expect(disabled()).toEqual(['true', 'true'])

		wrapper.unmount()

		expect(engine.options.get('owner')).toBeUndefined()
		expect(live()).toEqual([])
	})
})

/** Владелец в опциях движка: без `ctrl` его собирает монтирование. */
function ownerOf(engine: TListBoxCollection): TListBox {
	const owner = engine.options.get('owner')

	if (!(owner instanceof TListBox)) throw new Error('владельца у движка нет')

	return owner
}

/** `data-disabled` элементов списка в документе. */
function itemsDisabled(): (string | null)[] {
	return [...document.querySelectorAll('.so-list-box-item')].map((item) =>
		item.getAttribute('data-disabled'),
	)
}

/**
 * Без `ctrl` каждое монтирование собирает своего владельца, а движок снаружи
 * тот же. Новый ListBox Vue принимает в `setup()`, а прежний снимает в
 * `onUnmounted`, после прохода перерисовки, — смена `key` и перенос между
 * родителями. Привязку забирает новое монтирование, хотя прежнее ещё держит
 * движок, а снятие прежнего её не трогает.
 */
describe('ListBox над движком снаружи без ctrl, перемонтированный за одну перерисовку', () => {
	it.each([
		[
			'смена key',
			`<ListBox :key="swapped ? 'second' : 'first'" :engine="engine" :disabled="disabled" />`,
		],
		[
			'перенос между родителями',
			`
				<div v-if="!swapped" class="so-test-first"><ListBox :engine="engine" :disabled="disabled" /></div>
				<section v-else class="so-test-second"><ListBox :engine="engine" :disabled="disabled" /></section>
			`,
		],
	])(
		'%s: движок у владельца нового монтирования, после снятия на шинах ничего',
		async (_name, template) => {
			const engine = createEngineListBox({ items: ITEMS })
			const extensions = Object.values(engine.extensions).flatMap((extension) =>
				extension ? [extension.events] : [],
			)
			const live = watchBuses([engine.events, ...extensions])
			const swapped = ref(false)
			const disabled = ref(false)
			const Host = defineComponent({
				components: { ListBox },
				setup: () => ({ swapped, disabled, engine }),
				template,
			})
			const wrapper = mount(Host, { attachTo: document.body })

			await nextTick()

			const first = ownerOf(engine)

			swapped.value = true
			await nextTick()

			// Перемонтирован: элементы одного списка, движок — у нового владельца
			expect(document.querySelectorAll('.so-list-box-item')).toHaveLength(ITEMS.length)
			expect(ownerOf(engine)).not.toBe(first)

			// Прежний владелец отпущен: его `disabled` до элементов не доходит
			first.disabled = true
			await nextTick()

			expect(itemsDisabled()).not.toContain('true')

			// Подписки на нового живы: его `disabled` доходит до элементов
			disabled.value = true
			await nextTick()

			expect(itemsDisabled()).toEqual(['true', 'true'])

			wrapper.unmount()

			expect(engine.options.get('owner')).toBeUndefined()
			expect(live()).toEqual([])
		},
	)
})

describe('Breadcrumbs external engine lifetime', () => {
	it('releases subscriptions after repeated mounts', async () => {
		const owner = new TBreadcrumbs()
		const engine = createEngineBreadcrumbs({
			owner,
			items: [
				{ text: 'Home', href: '#home' },
				{ text: 'Page', _: { active: true } },
			],
		})
		const live = watchBuses([
			owner.events,
			engine.events,
			...Object.values(engine.extensions).flatMap((extension) =>
				extension ? [extension.events] : [],
			),
			engine.extensions.breadcrumbs.menu.events,
		])

		for (let index = 0; index < 3; index++) {
			const app = mount(Breadcrumbs, {
				props: { ctrl: owner, engine },
				attachTo: document.body,
			})
			await nextTick()
			expect(app.findAll('.so-breadcrumbs-item')).toHaveLength(2)
			app.unmount()
		}
		expect(live()).toEqual([])
	})
})

describe('Vue SSR lifetime', () => {
	it('releases an external engine before the first change after renderToString', async () => {
		const engine = createEngineTabs({ items: ITEMS })
		const updates = vi.fn()

		for (let i = 0; i < 3; i++) {
			await renderToString(
				createSSRApp({
					render: () => h(Tabs, { engine, 'onUpdate:items': updates }),
				}),
			)
		}

		expect(engine.options.get('owner')).toBeUndefined()

		engine.extensions.plain.remove(engine.extensions.batch.items[0])
		await nextTick()

		expect(updates).not.toHaveBeenCalled()
	})

	it.each([
		['Tabs', Tabs, () => createEngineTabs({ owner: new TTabs(), items: ITEMS })],
		['Tags', Tags, () => createEngineTags({ owner: new TTags(), items: ITEMS })],
		['ListBox', ListBox, () => createEngineListBox({ owner: new TListBox(), items: ITEMS })],
	] as const)(
		'%s restores the engine owner and releases its listeners',
		async (_, view: Component, create) => {
			const engine = create()
			const owner = engine.options.get('owner')
			const items = engine.extensions.batch.items
			const live = watchBuses([
				engine.events,
				engine.getCore().driver.events,
				...Object.values(engine.extensions).flatMap((extension) =>
					extension ? [extension.events] : [],
				),
				...items.map((item) => item.events),
			])
			const updates = vi.fn()

			const html = await renderToString(
				createSSRApp({
					render: () => h(view, { engine, 'onUpdate:items': updates }),
				}),
			)

			expect(html).toContain(ITEMS[0].text)
			expect(engine.options.get('owner')).toBe(owner)
			expect(engine.extensions.batch.items).toEqual(items)
			expect(live()).toEqual([])

			engine.extensions.batch.clear()
			await nextTick()

			expect(updates).not.toHaveBeenCalled()
		},
	)

	it('keeps the engine owner when the server renders its own controller', async () => {
		const ctrl = new TTabs()
		const engine = createEngineTabs({ owner: ctrl, items: ITEMS })

		await renderToString(createSSRApp({ render: () => h(Tabs, { ctrl, engine }) }))

		expect(engine.options.get('owner')).toBe(ctrl)
	})

	it('restores the original owner when two renders overlap', async () => {
		const owner = new TTabs()
		const engine = createEngineTabs({ owner, items: ITEMS })
		const render = () => renderToString(createSSRApp({ render: () => h(Tabs, { engine }) }))

		await Promise.all([render(), render()])

		expect(engine.options.get('owner')).toBe(owner)
	})

	it.each(['replace', 'clear'])(
		'keeps an explicit owner change during SSR (%s)',
		async (action) => {
			const replacement = action === 'replace' ? new TTabs() : undefined
			const engine = createEngineTabs({ owner: new TTabs(), items: ITEMS })
			const render = () =>
				h(
					Tabs,
					{ engine },
					{
						content: () => {
							engine.options.set({ owner: replacement })
							return null
						},
					},
				)

			await renderToString(createSSRApp({ render }))

			expect(engine.options.get('owner')).toBe(replacement)
		},
	)

	it('stops listening to a Button controller when rendering ends', async () => {
		const ctrl = new TButton({ text: 'Before' })
		const live = watchBuses([ctrl.events])
		const update = vi.fn()
		const html = await renderToString(
			createSSRApp({
				render: () =>
					h(Button, { ctrl, 'onUpdate:text': update, 'onUpdate:disabled': update }),
			}),
		)

		expect(html).toContain('Before')
		expect(live()).toEqual([])

		ctrl.text = 'After'
		ctrl.disabled = true
		await nextTick()

		expect(update).not.toHaveBeenCalled()
	})
})
