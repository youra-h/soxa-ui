/**
 * Layers of ready components from `@soxa-ui/vue/authoring`: own markup over a
 * Soxa setup, and the Soxa markup over an own setup.
 */

import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick, type SetupContext } from 'vue'
import {
	TButton,
	createEngineBreadcrumbs,
	type TAccordionCollectionFacade,
	type TBreadcrumbsCollectionFacade,
} from '@soxa-ui/core'
import {
	ButtonDescriptor,
	collectionAdapterExtension,
	type ICollectionExtensionOptions,
	TCollectionExtension,
	TDragAndDropCollectionExtension,
	type TInstanceContext,
} from '@soxa-ui/setup'
import { Accordion, Button } from '@soxa-ui/vue'
import {
	BreadcrumbsItemTemplate,
	BreadcrumbsTemplate,
	ButtonTemplate,
	StepperContentTemplate,
	StepperTemplate,
	createVueAdapterContext,
	useAdapter,
	useSetupAccordion,
	useSetupBreadcrumbs,
	useSetupBreadcrumbsItem,
	useSetupButton,
	useSetupStepper,
	useSetupStepperContent,
	type AccordionProps,
	type BreadcrumbsItemProps,
	type BreadcrumbsProps,
	type ButtonProps,
	type StepperContentProps,
	type StepperProps,
} from '../src/authoring'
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
		...ButtonTemplate,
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

	it('exposes useSetupButton for programmatic setup composition', async () => {
		const Composed = defineComponent({
			...Button,
			setup(props: ButtonProps, context: SetupContext) {
				return useSetupButton(props, context)
			},
		})
		const wrapper = mount(Composed, { props: { text: 'Composed' } })

		expect(wrapper.find('.so-button__text').text()).toBe('Composed')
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

it('installs an author extension after the built-ins and before collection attachment', async () => {
	const trace: string[] = []
	const statusKey = { name: 'authoring-test' }

	class ObserveCollection {
		constructor(
			context: TInstanceContext<TAccordionCollectionFacade>,
			options: ICollectionExtensionOptions & { label: string },
		) {
			expect(context.get(TCollectionExtension)).toBeDefined()
			expect(context.get(TDragAndDropCollectionExtension)).toBeDefined()
			options.elevator(statusKey).down(options.label)
			context.events.on('attach', () => trace.push(options.label))
			context.events.on('destroy', () => trace.push('destroy'))
		}
	}

	class OptionlessObserve {
		constructor(
			context: TInstanceContext<TAccordionCollectionFacade>,
			options: ICollectionExtensionOptions,
		) {
			expect(options.elevator).toBeTypeOf('function')
			context.events.on('attach', () => trace.push('optionless'))
		}
	}

	const OwnAccordion = defineComponent({
		...Accordion,
		setup(props: AccordionProps, context: SetupContext) {
			return useSetupAccordion(props, context, {
				extensions: [
					collectionAdapterExtension(ObserveCollection, { label: 'attach' }),
					collectionAdapterExtension(OptionlessObserve),
				],
			})
		},
	})
	const wrapper = mount(OwnAccordion, { props: { items: [{ value: 'a', text: 'A' }] } })

	try {
		expect(trace).toEqual(['attach', 'optionless'])
		const header = wrapper.get('button[aria-expanded]')
		expect(header.text()).toBe('A')
		await header.trigger('click')
		expect(header.attributes('aria-expanded')).toBe('true')
	} finally {
		wrapper.unmount()
	}
	expect(trace).toEqual(['attach', 'optionless', 'destroy'])
})

it('reuses Breadcrumbs owner and item markup with authored setup and mount cleanup', async () => {
	const trace: string[] = []
	const engine = createEngineBreadcrumbs()

	class ObserveTrail {
		constructor(context: TInstanceContext<TBreadcrumbsCollectionFacade>) {
			expect(context.get(TCollectionExtension)).toBeDefined()
			context.events.on('attach', () => trace.push('attach'))
			context.events.on('destroy', () => trace.push('destroy'))
		}
	}

	const Trail = defineComponent({
		...BreadcrumbsTemplate,
		setup(props: BreadcrumbsProps, context: SetupContext) {
			return useSetupBreadcrumbs(props, context, {
				extensions: [collectionAdapterExtension(ObserveTrail)],
			})
		},
	})
	const TrailItem = defineComponent({
		...BreadcrumbsItemTemplate,
		setup(props: BreadcrumbsItemProps, context: SetupContext) {
			return useSetupBreadcrumbsItem(props, context)
		},
	})

	const wrapper = mount(Trail, {
		props: { engine },
		slots: {
			default: () =>
				h(
					TrailItem,
					{ text: 'Current', active: true },
					{
						default: ({ text, active }: { text: string; active: boolean }) =>
							h('strong', active ? text : ''),
					},
				),
		},
	})

	try {
		await nextTick()
		expect(trace).toEqual(['attach'])
		expect(engine.extensions.batch.items).toHaveLength(1)
		expect(wrapper.get('[aria-current="page"] strong').text()).toBe('Current')
	} finally {
		wrapper.unmount()
	}
	expect(engine.extensions.batch.items).toHaveLength(0)
	expect(trace).toEqual(['attach', 'destroy'])
})

it('connects authored Stepper content to its owner across a value change', async () => {
	const Steps = defineComponent({
		...StepperTemplate,
		setup(props: StepperProps, context: SetupContext) {
			return useSetupStepper(props, context)
		},
	})
	const Panel = defineComponent({
		...StepperContentTemplate,
		setup(props: StepperContentProps, context: SetupContext) {
			return useSetupStepperContent(props, context)
		},
	})

	const wrapper = mount(Steps, {
		props: {
			value: 'contact',
			items: [
				{ value: 'contact', text: 'Contact' },
				{ value: 'shipping', text: 'Shipping' },
			],
		},
		slots: {
			content: () => [
				h(Panel, { value: 'contact' }, () => 'Contact panel'),
				h(Panel, { value: 'shipping' }, () => 'Shipping panel'),
			],
		},
	})

	try {
		expect(wrapper.get('.so-stepper-content').text()).toBe('Contact panel')
		await wrapper.setProps({ value: 'shipping' })
		expect(wrapper.get('[aria-current="step"]').text()).toContain('Shipping')
		expect(wrapper.get('.so-stepper-content').text()).toBe('Shipping panel')
	} finally {
		wrapper.unmount()
	}
})
