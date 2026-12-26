/**
 * Slider во Vue — проводка целиком, на настоящей разметке.
 *
 * Жест и клавиши считают ядро и плагины (`core/__tests__/slider.spec.ts`,
 * `plugins/__tests__/slide-*.plugin.spec.ts`), раскладку и настоящий ввод —
 * браузер (`playground/vue/browser/slider.spec.ts`). Здесь важно, что они
 * сходятся в разметке: ручка на каждое значение, поле с ходом, шагом и
 * именем, позиции переменными, слоты со scope и `v-model` в той форме, в
 * какой его задали.
 */

import { vi, describe, it, expect, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { hydrate, unmountHydrated } from './hydrate'
import { renderToString } from 'vue/server-renderer'
import { createSSRApp, h, nextTick, ref } from 'vue'
import { createEngineSlider, TSlider, TSliderItem } from '@soxa-ui/core'
import type { ISliderProps, TSliderValue } from '@soxa-ui/core'
import type { DescriptorSlots, SliderDescriptor } from '@soxa-ui/setup'
import { Field, Label, Slider } from '@soxa-ui/vue'

type TMarkScope = DescriptorSlots<typeof SliderDescriptor>['mark']
type TThumbScope = DescriptorSlots<typeof SliderDescriptor>['thumb']

/** Плагины цепляют слушатели по `element:ready`, а оно приходит кадром. */
const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve))

let wrapper: ReturnType<typeof mount> | null = null

afterEach(() => {
	unmountHydrated()
	wrapper?.unmount()
	wrapper = null
	document.body.innerHTML = ''
})

/** Ползунок в документе; `v-model` — по-настоящему: значение возвращается пропом. */
async function render(props: Partial<ISliderProps> & Record<string, unknown> = {}) {
	const mounted = mount(Slider, {
		props: {
			...props,
			'onUpdate:value': (value: TSliderValue) => mounted.setProps({ value }),
		},
		attachTo: document.body,
	})

	wrapper = mounted

	await nextTick()
	await nextFrame()

	return mounted
}

/** Узел по селектору; нет его — тест падает здесь, а не на чтении свойства. */
function find(selector: string, scope: ParentNode = document): HTMLElement {
	const element = scope.querySelector(selector)

	if (!(element instanceof HTMLElement)) throw new Error(`${selector}: HTML-узла нет`)

	return element
}

const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)]
const fields = () => all('.so-slider__input').filter((node) => node instanceof HTMLInputElement)
const field = (index = 0) => {
	const node = fields()[index]

	if (!(node instanceof HTMLInputElement)) throw new Error(`поля ${index} нет`)

	return node
}

const position = (node: HTMLElement) => node.style.getPropertyValue('--so-slider-position')

/** Клавиша на поле, как у пользователя: всплывает до корня. */
async function press(target: HTMLElement, key: string): Promise<void> {
	target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
	await nextTick()
}

describe('разметка', () => {
	it('корень — span с классами, состояниями и направлением; всё внутри — span', async () => {
		await render({ direction: 'rtl', size: 'lg' })

		const root = find('.so-slider')

		expect(root.localName).toBe('span')
		expect(root.classList.contains('so-slider--orientation-horizontal')).toBe(true)
		expect(root.classList.contains('so-slider--size-lg')).toBe(true)
		expect(root.dataset.dragging).toBe('false')
		expect(root.dataset.disabled).toBe('false')
		expect(root.getAttribute('dir')).toBe('rtl')
		// Набор ARIA — полям, не корню
		expect(root.hasAttribute('aria-orientation')).toBe(false)
		expect(
			all('.so-slider *').filter((node) => !['span', 'input'].includes(node.localName)),
		).toEqual([])
	})

	it('число — одна ручка, массив — по ручке на элемент', async () => {
		const mounted = await render({ value: 30 })

		expect(all('.so-slider__thumb')).toHaveLength(1)

		await mounted.setProps({ value: [10, 50, 90] })

		expect(all('.so-slider__thumb')).toHaveLength(3)
		expect(fields().map((node) => node.value)).toEqual(['10', '50', '90'])
	})

	it('поле ручки: ход, шаг, значение, name, disabled и имя', async () => {
		await render({
			value: [20, 60],
			// Зазор — в шагах шкалы: один шаг по 5
			minStepsBetweenThumbs: 1,
			step: 5,
			name: 'price',
			orientation: 'vertical',
			thumbLabels: ['От', 'До'],
			aria_label: 'Цена',
		})

		const [first, second] = fields()
		const root = find('.so-slider')

		expect(first.type).toBe('range')
		expect([first.min, first.max, first.step, first.value]).toEqual(['0', '55', '5', '20'])
		expect([second.min, second.max, second.value]).toEqual(['25', '100', '60'])
		expect(first.name).toBe('price')
		// Ориентация — на каждом поле, имя — у каждой ручки своё, из thumbLabels;
		// имя ползунка (aria_label) у нескольких ручек — у группы, корня
		expect([first, second].map((node) => node.getAttribute('aria-orientation'))).toEqual([
			'vertical',
			'vertical',
		])
		expect(first.getAttribute('aria-label')).toBe('От')
		expect(second.getAttribute('aria-label')).toBe('До')
		expect(root.getAttribute('aria-label')).toBe('Цена')
		expect(root.hasAttribute('aria-orientation')).toBe(false)
		expect(first.hasAttribute('aria-disabled')).toBe(false)
	})

	it('одна ручка: aria_label называет её поле, корень — без роли и имени', async () => {
		await render({ value: 30, aria_label: 'Громкость' })

		const root = find('.so-slider')

		expect(field().getAttribute('aria-label')).toBe('Громкость')
		expect(root.hasAttribute('role')).toBe(false)
		expect(root.hasAttribute('aria-label')).toBe(false)
	})

	it('несколько ручек: корень — группа с aria_label, у полей его нет; выключенный — нативный disabled', async () => {
		await render({ value: [20, 60], aria_label: 'Цена', disabled: true })

		const root = find('.so-slider')

		expect(root.getAttribute('role')).toBe('group')
		expect(root.getAttribute('aria-label')).toBe('Цена')
		expect(fields().map((node) => node.hasAttribute('aria-label'))).toEqual([false, false])
		expect(fields().every((node) => node.disabled)).toBe(true)
		expect(root.dataset.disabled).toBe('true')
	})

	it('число ручек сменилось — набор корня и полей за ним', async () => {
		const mounted = await render({ value: 30, aria_label: 'Цена' })
		const root = find('.so-slider')

		await mounted.setProps({ value: [20, 80] })

		expect(root.getAttribute('role')).toBe('group')
		expect(root.getAttribute('aria-label')).toBe('Цена')
		expect(fields().map((node) => node.hasAttribute('aria-label'))).toEqual([false, false])

		await mounted.setProps({ value: 50 })

		expect(root.hasAttribute('role')).toBe(false)
		expect(root.hasAttribute('aria-label')).toBe(false)
		expect(field().getAttribute('aria-label')).toBe('Цена')
	})

	it('у шага списком поле без шага: step="any"', async () => {
		await render({ value: 5, step: [1, 5, 10] })

		expect(field().step).toBe('any')
	})

	it('keeps the off-grid maximum in the model and native range input', async () => {
		const mounted = await render({ value: 90.09, step: 10.01 })

		await press(field(), 'ArrowRight')

		expect(mounted.props('value')).toBe(100)
		expect([field().max, field().step, field().value]).toEqual(['100', 'any', '100'])

		await press(field(), 'ArrowLeft')
		expect(mounted.props('value')).toBe(90.09)
		expect(field().value).toBe('90.09')
	})

	it('позиции — CSS-переменными: ручка, заливка, метки', async () => {
		await render({ value: [20, 70], marks: [{ value: 50 }] })

		expect(position(find('.so-slider__thumb'))).toBe('20%')
		expect(find('.so-slider__range').style.getPropertyValue('--so-slider-range-start')).toBe(
			'20%',
		)
		expect(find('.so-slider__range').style.getPropertyValue('--so-slider-range-end')).toBe(
			'70%',
		)
		expect(position(find('.so-slider__mark'))).toBe('50%')
	})
})

describe('метки', () => {
	it('не заданы — контейнера меток нет', async () => {
		await render()

		expect(document.querySelector('.so-slider__marks')).toBeNull()
	})

	/**
	 * Внутри пустой подписи — только текстовые узлы нулевой длины (якоря
	 * фрагмента слота и пустая запасная подпись). Браузерный `:empty` их не
	 * считает, jsdom — считает, поэтому что подпись не видна, проверяет
	 * браузерный прогон; здесь — что в ней нет ни элемента, ни символа.
	 */
	it('подпись — label метки; без подписи — пустой узел, тема прячет его по :empty', async () => {
		await render({
			value: 20,
			marks: [{ value: 0, label: 'Мин' }, { value: 20 }, { value: 100, label: 'Макс' }],
		})

		const labels = all('.so-slider__mark-label')
		const empty = [...labels[1].childNodes].every(
			(node) => node.nodeType === Node.TEXT_NODE && node.textContent === '',
		)

		expect(labels.map((node) => node.textContent)).toEqual(['Мин', '', 'Макс'])
		expect(empty).toBe(true)
	})

	it('состояния: внутри заливки и под ручкой', async () => {
		await render({ value: 20, marks: [{ value: 0 }, { value: 20 }, { value: 100 }] })

		expect(all('.so-slider__mark').map((node) => node.dataset.inRange)).toEqual([
			'true',
			'true',
			'false',
		])
		expect(all('.so-slider__mark').map((node) => node.dataset.current)).toEqual([
			'false',
			'true',
			'false',
		])
	})

	it('true — точки шкалы', async () => {
		await render({ step: 25, marks: true })

		expect(all('.so-slider__mark').map(position)).toEqual(['0%', '25%', '50%', '75%', '100%'])
	})

	/**
	 * Подписи меток — зрительная шкала: значение и границы объявляет поле. Что
	 * в подписи `Label` их текст не входит в имя поля, проверяет браузер
	 * (`playground/vue/browser/slider.spec.ts`), здесь — что блок скрыт.
	 */
	it('блок меток — под aria-hidden', async () => {
		await render({ value: 20, marks: [{ value: 0, label: 'Мин' }, { value: 100 }] })

		expect(find('.so-slider__marks').getAttribute('aria-hidden')).toBe('true')
	})
})

describe('v-model сохраняет форму значения', () => {
	it('число остаётся числом', async () => {
		const mounted = await render({ value: 50 })

		await press(field(), 'ArrowRight')

		expect(mounted.emitted('update:value')).toEqual([[51]])
		expect(field().value).toBe('51')
	})

	it('массив остаётся массивом', async () => {
		const mounted = await render({ value: [20, 80] })

		await press(field(1), 'ArrowLeft')

		expect(mounted.emitted('update:value')).toEqual([[[20, 79]]])
		expect(field(1).value).toBe('79')
	})

	it('commit — событием компонента, в форме значения', async () => {
		const mounted = await render({ value: [20, 80] })

		await press(field(0), 'End')

		expect(mounted.emitted('commit')).toEqual([[{ newValue: [80, 80], oldValue: [20, 80] }]])
	})

	it('ctrl: значение снаружи и из разметки — одно', async () => {
		const ctrl = new TSlider({ value: 10 })

		await render({ ctrl })

		ctrl.value = 40
		await nextTick()

		expect(field().value).toBe('40')
		expect(position(find('.so-slider__thumb'))).toBe('40%')
	})
})

describe('слоты со scope', () => {
	it('mark получает значение и подпись метки', async () => {
		wrapper = mount(Slider, {
			props: { marks: [{ value: 0, label: 'Мин' }, { value: 100 }] },
			slots: {
				mark: ({ value, label }: TMarkScope) => `${label ?? '—'}:${value}`,
			},
			attachTo: document.body,
		})
		await nextTick()

		expect(all('.so-slider__mark-label').map((node) => node.textContent)).toEqual([
			'Мин:0',
			'—:100',
		])
	})

	it('thumb — содержимое подсказки, со значением и номером ручки', async () => {
		wrapper = mount(Slider, {
			props: { value: [20, 80], tooltip: 'always' },
			slots: {
				thumb: ({ value, index }: TThumbScope) =>
					h('b', { class: 'so-test-thumb' }, `${index}:${value}`),
			},
			attachTo: document.body,
		})
		await nextTick()

		const probes = all('.so-test-thumb')

		expect(probes.map((node) => node.textContent)).toEqual(['0:20', '1:80'])
		expect(probes.map((node) => node.parentElement?.className)).toEqual([
			'so-slider__tooltip',
			'so-slider__tooltip',
		])
	})
})

/**
 * Подсказка со значением — разметка внутри ручки. Рисовать ли её, решает ядро
 * (`tooltipRendered`), когда показывать в `auto` — тема: это и то, что
 * подсказка едет за ручкой, проверяет браузер
 * (`playground/vue/browser/slider.spec.ts`).
 */
describe('подсказка со значением', () => {
	const tooltips = () => all('.so-slider__tooltip')

	it('без режима подсказки нет, и слот thumb не рисуется', async () => {
		wrapper = mount(Slider, {
			props: { value: [20, 80] },
			slots: { thumb: () => h('b', { class: 'so-test-thumb' }, '?') },
			attachTo: document.body,
		})
		await nextTick()

		expect(find('.so-slider').classList.contains('so-slider--tooltip-none')).toBe(true)
		expect(tooltips()).toEqual([])
		expect(all('.so-test-thumb')).toEqual([])
	})

	it('auto — по подсказке на ручку сразу после поля, под aria-hidden', async () => {
		await render({ value: [20, 80], tooltip: 'auto' })

		expect(find('.so-slider').classList.contains('so-slider--tooltip-auto')).toBe(true)
		expect(tooltips().map((node) => node.localName)).toEqual(['span', 'span'])
		expect(tooltips().map((node) => node.previousElementSibling?.localName)).toEqual([
			'input',
			'input',
		])
		expect(tooltips().map((node) => node.getAttribute('aria-hidden'))).toEqual(['true', 'true'])
	})

	it('текст — значение ручки, без пробелов, и меняется вместе с ним', async () => {
		await render({ value: [20, 80], tooltip: 'auto' })

		expect(tooltips().map((node) => node.textContent)).toEqual(['20', '80'])

		await press(field(1), 'ArrowLeft')

		expect(tooltips().map((node) => node.textContent)).toEqual(['20', '79'])
	})

	it('режим с экземпляра: включили — подсказка есть, выключили — нет', async () => {
		const ctrl = new TSlider({ value: 30 })

		await render({ ctrl })

		expect(tooltips()).toEqual([])

		ctrl.tooltip = 'always'
		await nextTick()

		expect(find('.so-slider').classList.contains('so-slider--tooltip-always')).toBe(true)
		expect(tooltips().map((node) => node.textContent)).toEqual(['30'])

		ctrl.tooltip = 'none'
		await nextTick()

		expect(tooltips()).toEqual([])
	})
})

describe('в подписи Label', () => {
	/**
	 * Подпись — цель клика первого поля: оно её первый labelable-потомок. Имена
	 * нескольких ручек при этом даёт `thumbLabels`, первой тоже (APG,
	 * Multi-Thumb Slider): в подписи значение второго поля вошло бы в имя
	 * первого. Имена в подписи считает браузер — `describe('имена ручек')` в
	 * `playground/vue/browser/slider.spec.ts`.
	 */
	it('подпись связана с первым полем', async () => {
		wrapper = mount(Label, {
			props: { text: 'Цена' },
			slots: { default: () => h(Slider, { value: [20, 80] }) },
			attachTo: document.body,
		})
		await nextTick()

		const label = document.querySelector('label')

		expect(label?.control).toBe(field(0))
	})
})

describe('Slider.Item', () => {
	it('binds declarative intervals independently and unregisters a removed sibling', async () => {
		const first = ref<[number, number]>([0, 30])
		const second = ref(true)
		wrapper = mount(
			() =>
				h(
					Slider,
					{ minStepsBetweenThumbs: 1 },
					{
						default: () => [
							h(Slider.Item, {
								value: first.value,
								'onUpdate:value': (value: [number, number]) => {
									first.value = value
								},
							}),
							second.value
								? h(Slider.Item, { value: [70, 100], name: 'last', disabled: true })
								: null,
						],
					},
				),
			{ attachTo: document.body },
		)

		await nextTick()
		await nextFrame()
		expect(fields().map((input) => input.value)).toEqual(['0', '30', '70', '100'])
		expect(field(2).disabled).toBe(true)
		expect(field(2).name).toBe('last')

		await press(field(1), 'End')

		expect(first.value).toEqual([0, 69])
		expect(all('.so-slider__range')).toHaveLength(2)
		expect(find('.so-slider-item').style.getPropertyValue('--so-slider-range-end')).toBe('69%')

		second.value = false
		await nextTick()
		await nextFrame()
		expect(fields()).toHaveLength(2)
		expect(field(1).max).toBe('100')
	})

	it('renders data intervals on the server', async () => {
		const html = await renderToString(
			h(Slider, { items: [{ value: [0, 30] }, { value: [70, 100] }] }),
		)

		expect(html.match(/so-slider__input/g)).toHaveLength(4)
		expect(html.match(/so-slider__range/g)).toHaveLength(2)
		expect(html).toContain('--so-slider-range-start:70%')
	})
})

it('keeps external interval controllers alive across mounts', async () => {
	const engine = createEngineSlider({ items: [{ value: [0, 30] }, { value: [70, 100] }] })
	const [left, right] = engine.extensions.batch.items
	const ctrl = new TSlider({ value: 12 })
	wrapper = mount(Slider, { props: { engine, ctrl }, attachTo: document.body })

	await nextTick()
	await nextFrame()
	await press(field(1), 'ArrowRight')
	expect(left.value).toEqual([0, 31])

	right.visible = false
	await nextTick()
	expect(fields()).toHaveLength(2)
	wrapper.unmount()
	wrapper = null

	expect(engine.extensions.batch.items).toEqual([left, right])
	expect(ctrl.value).toBe(12)
	right.visible = true
	wrapper = mount(Slider, { props: { engine }, attachTo: document.body })
	await nextTick()
	expect(fields().map((input) => input.value)).toEqual(['0', '31', '70', '100'])
})

it('hydrates prepared Slider.Item declarations with the same fills and fields', async () => {
	const items = [{ value: [0, 30] }, { value: [70, 100] }]
	const { server, client, warnings } = await hydrate(() =>
		h(
			Slider,
			{ initial: { items } },
			{ default: () => items.map((_, initial) => h(Slider.Item, { initial })) },
		),
	)

	for (const root of [server, client]) {
		expect(root.querySelectorAll('.so-slider__input')).toHaveLength(4)
		expect(root.querySelectorAll('.so-slider__range')).toHaveLength(2)
		expect(
			root
				.querySelectorAll<HTMLElement>('.so-slider-item')[1]
				.style.getPropertyValue('--so-slider-range-start'),
		).toBe('70%')
	}
	expect(warnings).toEqual([])
})

it('rejects invalid prepared intervals before creating items', async () => {
	const errors: unknown[] = []
	const app = createSSRApp({
		render: () => h(Slider, { initial: { items: [{ value: [0, 1, 2] }] } }),
	})

	// Let Vue finish SSR setup so later client mounts still register their lifecycle hooks.
	app.config.errorHandler = (error) => errors.push(error)
	await renderToString(app)

	expect(errors[0]).toEqual(new Error('Slider initial value must contain two finite numbers.'))
})

describe('interval ownership', () => {
	it.each(['items', 'declarations', 'initial'])(
		'retains %s across replacement with the same controller',
		async (mode) => {
			const key = ref(0)
			const ctrl = new TSlider({ value: 12 })
			const items: { value: [number, number] }[] = [{ value: [0, 30] }, { value: [70, 100] }]

			wrapper = mount(
				() => {
					const props = { ctrl, key: key.value }

					if (mode === 'items') return h(Slider, { ...props, items })
					if (mode === 'initial')
						return h(
							Slider,
							{ ...props, initial: { items } },
							{
								default: () =>
									items.map((_, initial) => h(Slider.Item, { initial })),
							},
						)

					return h(Slider, props, {
						default: () => items.map(({ value }) => h(Slider.Item, { value })),
					})
				},
				{ attachTo: document.body },
			)

			await nextTick()
			await nextFrame()

			key.value++
			await nextTick()
			await nextFrame()

			expect(ctrl.value).toEqual([0, 30, 70, 100])
			expect(all('.so-slider__range')).toHaveLength(2)

			await press(field(1), 'ArrowRight')
			expect(ctrl.value).toEqual([0, 31, 70, 100])
		},
	)

	it('preserves fills and releases subscriptions for reactive controllers', async () => {
		const left = new TSliderItem({ value: [0, 30] })
		const right = new TSliderItem({ value: [70, 100] })
		const items = ref([left, right])
		const on = vi.spyOn(left.events, 'on')
		const off = vi.spyOn(left.events, 'off')

		for (let cycle = 0; cycle < 4; cycle++) {
			wrapper = mount(() => h(Slider, { items: items.value }), { attachTo: document.body })
			await nextTick()
			expect(
				all('.so-slider__range')[1].style.getPropertyValue('--so-slider-range-start'),
			).toBe('70%')

			wrapper.unmount()
			wrapper = null
		}

		expect(on).toHaveBeenCalledWith('change:value', expect.any(Function))
		for (const [event, callback] of on.mock.calls) {
			expect(off).toHaveBeenCalledWith(event, callback)
		}
	})

	it.each([true, false])(
		'hydrates an external engine without a server-side owner (initial=%s)',
		async (initial) => {
			const items: { value: [number, number] }[] = [{ value: [0, 30] }, { value: [70, 100] }]
			const engine = createEngineSlider({ items })
			const ctrl = new TSlider({ value: 12 })
			const { server, client, warnings } = await hydrate(
				() =>
					h(
						Slider,
						{ engine, ctrl, ...(initial ? { initial: { items } } : {}) },
						initial
							? {
									default: () =>
										items.map((_, initial) => h(Slider.Item, { initial })),
								}
							: {},
					),
				() => {
					expect(engine.options.get('owner')).toBeUndefined()
					expect(ctrl.value).toBe(12)
				},
			)

			for (const root of [server, client]) {
				expect(root.querySelectorAll('.so-slider__input')).toHaveLength(4)
				const fills = root.querySelectorAll<HTMLElement>('.so-slider__range')
				expect(fills).toHaveLength(2)
				expect(fills[1].style.getPropertyValue('--so-slider-range-start')).toBe('70%')
			}
			expect(warnings).toEqual([])
		},
	)
})

it('retains the mounted interval when its sibling is removed', async () => {
	const left = new TSliderItem({ value: [0, 30] })
	const right = new TSliderItem({ value: [70, 100] })
	const ctrl = new TSlider({ value: 12 })
	const items = ref([left, right])

	wrapper = mount(() => h(Slider, { ctrl, items: items.value }), { attachTo: document.body })
	await nextTick()

	items.value = [right]
	await nextTick()

	expect(right.rendered).toBe(true)
	expect(ctrl.value).toEqual([70, 100])
	expect(fields()).toHaveLength(2)

	right.value = [75, 100]
	await nextTick()

	expect(ctrl.value).toEqual([75, 100])
	expect(field(0).value).toBe('75')
})

it('keeps the active engine unchanged while rendering other inputs on the server', async () => {
	const items: { value: [number, number] }[] = [{ value: [0, 30] }, { value: [70, 100] }]
	const ctrl = new TSlider({ value: 12 })
	const engine = createEngineSlider({ items, owner: ctrl })
	const [left, right] = engine.extensions.batch.items
	const changes = vi.fn()
	ctrl.events.on('change:value', changes)

	const html = await renderToString(h(Slider, { engine, items: [{ value: [40, 50] }] }))

	expect(changes).not.toHaveBeenCalled()
	expect(ctrl.value).toEqual([0, 30, 70, 100])
	expect(engine.extensions.batch.items[0]).toBe(left)
	expect(engine.extensions.batch.items[1]).toBe(right)
	expect(html).toContain('--so-slider-range-start:40%')
})

it('names the interval group from Field on the server', async () => {
	const items: { value: [number, number] }[] = [{ value: [0, 30] }, { value: [70, 100] }]
	const html = await renderToString(
		h(Field, { label: 'Price' }, { default: () => h(Slider, { items }) }),
	)

	const page = document.createElement('div')
	page.innerHTML = html

	const id = page.querySelector('label')?.id

	expect(id).toBeTruthy()
	expect(page.querySelector('.so-slider')?.getAttribute('aria-labelledby')).toBe(id)
})

it('inherits the owner size before hydration without changing external items', async () => {
	const items: { value: [number, number] }[] = [{ value: [0, 30] }, { value: [70, 100] }]
	const engine = createEngineSlider({ items })
	const { server, warnings } = await hydrate(
		() => h(Slider, { size: 'lg', engine }),
		() => {
			expect(engine.extensions.batch.items[0].size).toBe('normal')
		},
	)

	expect(server.querySelectorAll('.so-slider-item--size-lg')).toHaveLength(2)
	expect(warnings).toEqual([])
})
