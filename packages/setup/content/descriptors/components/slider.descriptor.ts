/**
 * Дескриптор Slider (TSlider) — ползунок: число или несколько чисел,
 * которые задают перетаскиванием, клавишами и жестом скринридера.
 *
 * Наследует ValueControlDescriptor (value, name, disabled, focused, size,
 * variant, наборы, плагины element/ready/action/aria) и добавляет шкалу,
 * ось, метки, щелчок к меткам, имена ручек, подсказку со значением, выходы
 * для разметки — с набором корня и наборами полей ручек — и плагины
 * указателя и клавиатуры.
 */

import { defineComponent, defineDescriptor, defineType } from '../../../protected/define'
import {
	TSlider,
	TSliderCollectionFacade,
	TSliderItem,
	TSliderItemCollectionFacade,
} from '@soxa-ui/core'
import {
	ActionPluginDescriptor,
	CollectionBundlesPluginDescriptor,
	CollectionInitialPluginDescriptor,
	CollectionInitialPartPluginDescriptor,
	SlideKeyboardPluginDescriptor,
	SlidePointerPluginDescriptor,
} from '../plugins'
import { CollectionDescriptor } from './collection'
import { ValueControlDescriptor } from './value-control.descriptor'

/**
 * Триггеры выходов, которые зависят от позиции значения: сама она, границы
 * хода и сторона оси. Шаг меняет позицию только через значение, и его
 * `change:value` уже в списке.
 */
const POSITION_TRIGGERS = [
	'change:value',
	'change:ranges',
	'change:min',
	'change:max',
	'change:inverted',
] as const

export const SliderDescriptor = defineDescriptor(() =>
	defineComponent({
		ctor: TSlider,

		extends: ValueControlDescriptor(),

		contribution: {
			slots: {
				default: { description: 'Declarative Slider.Item intervals in track order' },
				mark: {
					scope: {
						value: defineType<number>(Number),
						label: defineType<string | undefined>(String),
					},
					description: 'Подпись метки. По умолчанию — её label; пустая подпись не видна',
				},
				thumb: {
					scope: {
						value: defineType<number>(Number),
						index: defineType<number>(Number),
					},
					description:
						'Содержимое подсказки у ручки. По умолчанию — значение ручки; рисуется, только когда подсказка включена (tooltip)',
				},
			},
			props: {
				/**
				 * Значение переобъявлено типом: число — одна ручка, массив — по
				 * ручке на элемент. Триггер остаётся у ValueControl.
				 */
				value: { type: [Number, Array] },
				min: { type: Number, triggers: ['change:min'] },
				max: { type: Number, triggers: ['change:max'] },
				step: { type: [Number, Array], triggers: ['change:step'] },
				largeStep: { type: Number, triggers: ['change:largeStep'] },
				orientation: { type: String, triggers: ['change:orientation'] },
				inverted: { type: Boolean, triggers: ['change:inverted'] },
				origin: { type: Number, triggers: ['change:origin'] },
				marks: { type: [Boolean, Array], triggers: ['change:marks'] },
				minStepsBetweenThumbs: { type: Number, triggers: ['change:minStepsBetweenThumbs'] },
				thumbLabels: { type: Array, triggers: ['change:thumbLabels'] },
				/**
				 * Щелчок к меткам и его радиус в px. Что делает режим, решает
				 * стратегия плагина указателя: разметке и теме он не виден.
				 */
				snap: { type: String, triggers: ['change:snap'] },
				snapRadius: { type: Number, triggers: ['change:snapRadius'] },
				/**
				 * Подсказка со значением у ручки: режим и рисовать ли её. Второе
				 * вычисляет ядро — разметка без экземпляра формулу не повторяет, —
				 * а когда показывать в `auto`, решает тема.
				 */
				tooltip: { type: String, triggers: ['change:tooltip'] },
				tooltipRendered: { type: Boolean, protected: true, triggers: ['change:tooltip'] },
				/**
				 * Набор корня: у нескольких ручек корень — группа с именем и
				 * описанием ползунка, у одной набор пуст — `aria` ползунка уходит
				 * её полю (`thumbs`). Решает ядро по числу ручек — форме значения,
				 * — поэтому набор перечитывается на смену `aria` и значения.
				 */
				hasRanges: { type: Boolean, protected: true, triggers: ['change:ranges'] },
				rootAria: {
					type: Object,
					protected: true,
					triggers: ['change:aria', 'change:value', 'change:ranges'],
				},
				/**
				 * Ручки: значение, ход и шаг поля, позиция, `data-dragging` и набор
				 * поля целиком. Своего экземпляра у ручки нет — её наборы
				 * отдаются значением. Ход поля сужают соседи и зазор,
				 * `data-dragging` — жест, набор поля — `aria` ползунка (у одной
				 * ручки — весь, у нескольких — ориентация и ошибка) и имя ручки.
				 */
				thumbs: {
					type: Array,
					protected: true,
					triggers: [
						...POSITION_TRIGGERS,
						'change:step',
						'change:minStepsBetweenThumbs',
						'change:thumbLabels',
						'change:dragging',
						'change:aria',
					],
				},
				/** Края заливки: `--so-slider-range-start` и `--so-slider-range-end`. */
				rangeStyle: {
					type: Object,
					protected: true,
					triggers: [...POSITION_TRIGGERS, 'change:origin'],
				},
				/**
				 * Метки на рельсе: позиция, подпись, `data-in-range` и
				 * `data-current`. Точки шкалы зависят и от шага.
				 */
				shownMarks: {
					type: Array,
					protected: true,
					triggers: [
						...POSITION_TRIGGERS,
						'change:step',
						'change:marks',
						'change:origin',
					],
				},
			},
			events: [
				'commit',
				'change:min',
				'change:max',
				'change:step',
				'change:largeStep',
				'change:orientation',
				'change:inverted',
				'change:origin',
				'change:marks',
				'change:minStepsBetweenThumbs',
				'change:thumbLabels',
				'change:snap',
				'change:snapRadius',
				'change:tooltip',
				'change:dragging',
			],
		},

		plugins: [
			CollectionInitialPluginDescriptor.with({
				validateItemValue(value: unknown) {
					if (
						!Array.isArray(value) ||
						value.length !== 2 ||
						!value.every(Number.isFinite)
					) {
						throw new Error('Slider initial value must contain two finite numbers.')
					}
				},
			}),
			CollectionBundlesPluginDescriptor,
			// The first interval may be disabled while later thumbs still accept focus.
			ActionPluginDescriptor.with({
				focusTarget: (root: Element) =>
					root.querySelector(':scope > span > span > input[type="range"]:enabled'),
			}),
			SlidePointerPluginDescriptor,
			SlideKeyboardPluginDescriptor,
		],
	}),
)

export const SliderCollectionDescriptor = defineDescriptor(() =>
	defineComponent({
		ctor: TSliderCollectionFacade,
		extends: CollectionDescriptor(),
	}),
)

export const SliderItemDescriptor = defineDescriptor(() =>
	defineComponent({
		ctor: TSliderItem,
		extends: ValueControlDescriptor(),
		plugins: [CollectionInitialPartPluginDescriptor],
		contribution: {
			props: { value: { type: Array, triggers: ['change:value'] } },
			events: ['commit'],
		},
	}),
)

export const SliderCollectionItemDescriptor = defineDescriptor(() =>
	defineComponent({
		ctor: TSliderItemCollectionFacade,
		contribution: {
			props: {
				slider_rangeStyle: {
					type: Object,
					protected: true,
					triggers: ['change:ranges', 'change:order'],
				},
			},
		},
	}),
)
