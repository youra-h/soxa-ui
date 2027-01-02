import { afterEach, describe, expect, it, vi } from 'vitest'
import { TComponentView } from '@soxa-ui/core'
import {
	ComponentViewDescriptor,
	defineComponent,
	defineDescriptor,
	defineType,
} from '@soxa-ui/setup'
import {
	bind,
	bindSample,
	bindSlot,
	createWebcAdapterContext,
	defineElement,
	ElementBase,
	setSlotTemplate,
	useAdapter,
	type ITemplate,
} from '@soxa-ui/webc/authoring'

const descriptor = defineDescriptor(() =>
	defineComponent({
		ctor: TComponentView,
		extends: ComponentViewDescriptor(),
		contribution: {
			slots: {
				header: {},
				footer: {},
				item: { scope: { item: defineType<{ label: string }>(Object) } },
			},
		},
	}),
)

type TSlot = 'header' | 'footer' | 'item'
const appendSlots = ['header', 'footer'] as const
const elementName = 'so-test-dynamic-slots'

function part(root: ParentNode, name: string): HTMLElement {
	const result = root.querySelector<HTMLElement>(`[data-part="${name}"]`)

	if (!result) throw new Error(`Missing template part ${name}`)

	return result
}

function declaration(name: TSlot, marker: string): HTMLTemplateElement {
	const template = document.createElement('template')
	template.slot = name
	template.dataset.marker = marker
	template.innerHTML =
		'<button data-part="sample-label" data-bind="item.label"></button>' +
		'<span data-part="scope-guard" data-bind="secret">restricted</span>' +
		'<template slot="header" data-part="internal-template"></template>'

	part(template.content, 'sample-label').dataset.marker = marker

	return template
}

const paintSlot = vi.fn<(root: HTMLElement, slot: TSlot) => void>()
const readSecret = vi.fn(() => 'secret value')
const paintLegacy = vi.fn<(metadata: string | number, label: string | null) => void>()

function scope(root: HTMLElement) {
	return {
		item: { label: root.getAttribute('data-label') ?? '' },
		get secret() {
			return readSecret()
		},
	}
}

function region(root: HTMLElement, name: TSlot): HTMLElement {
	const section = document.createElement('section')
	const fallback = document.createElement('span')

	section.dataset.part = name
	fallback.dataset.part = `${name}-fallback`
	fallback.textContent = `${name} fallback`

	section.append(fallback)
	root.append(section)

	return section
}

const updates = new WeakMap<HTMLElement, ReturnType<typeof bindSample>>()
const template: ITemplate<TComponentView> = {
	create(root) {
		const header = region(root, 'header')
		const footer = region(root, 'footer')
		const item = region(root, 'item')
		const output = document.createElement('div')
		output.dataset.part = 'sample-output'
		item.append(output)

		const shared = root.getAttribute('data-shared-append')
		const headerTarget = shared === 'host' ? root : header
		const footerTarget = shared ? headerTarget : footer

		return {
			slots: {
				header: { mode: 'append', node: headerTarget },
				footer: { mode: 'append', node: footerTarget },
				item: { mode: 'sample' },
			},
		}
	},
	bindings: [
		...appendSlots.map((name) =>
			bindSlot<TComponentView>(name, (ctx) => {
				paintSlot(ctx.root, name)

				const declaration = ctx.slotted(name)[0]
				const target = part(ctx.root, name)
				const fallback = part(target, `${name}-fallback`)

				target.dataset.marker =
					declaration instanceof HTMLTemplateElement
						? (declaration.dataset.marker ?? '')
						: ''
				fallback.hidden = ctx.hasSlot(name)
			}),
		),
		bindSlot<TComponentView>('item', (ctx) => {
			const root = ctx.root
			paintSlot(root, 'item')

			const copy = ctx.sample('item')
			const fallback = part(root, 'item-fallback')
			const output = part(root, 'sample-output')
			const update = copy ? bindSample(copy) : undefined
			const internal = copy?.querySelector('[data-part="internal-template"]')

			root.querySelector(':scope > [data-part="internal-template"]')?.remove()
			if (internal) root.append(internal)

			fallback.hidden = copy !== null
			updates.set(root, update)
			update?.(scope(root))
			output.replaceChildren(...(copy ? [copy] : []))
		}),
		bind<TComponentView>('data-label', ({ root }) => {
			updates.get(root)?.(scope(root))
		}),
		...(['header', 7] as const).map((slot) => ({
			slot,
			...bind<TComponentView>('data-label', ({ root }) => {
				paintLegacy(slot, root.getAttribute('data-label'))
			}),
		})),
	],
}

const DynamicSlots = ElementBase(HTMLDivElement, {
	descriptor,
	template,
	attributes: ['data-label'],
	setup(host, ctrl, props, onUpdate) {
		return useAdapter(
			createWebcAdapterContext(host, descriptor(), { ctrl, props }),
			host,
			onUpdate,
		)
	},
})

defineElement(elementName, DynamicSlots, 'div')

function mount(
	initial: readonly TSlot[] = ['header', 'footer', 'item'],
	{ sharedAppend }: { sharedAppend?: 'header' | 'host' } = {},
) {
	const root = document.createElement('div', { is: elementName })
	const originals = new Map(initial.map((name) => [name, declaration(name, 'A')]))

	root.setAttribute('data-label', 'Initial')
	if (sharedAppend) root.setAttribute('data-shared-append', sharedAppend)
	root.append(...originals.values())
	document.body.append(root)

	return { root, originals }
}

/** Waits for mutation delivery and the adapter's queued paint. */
const settle = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

afterEach(() => {
	document.body.replaceChildren()
	paintSlot.mockClear()
	readSecret.mockClear()
	paintLegacy.mockClear()
})

describe('dynamic named templates', () => {
	it('preserves custom slot metadata on legacy bindings', async () => {
		const { root } = mount()
		expect(paintLegacy.mock.calls).toEqual([
			['header', 'Initial'],
			[7, 'Initial'],
		])

		paintLegacy.mockClear()

		root.append(declaration('header', 'B'))
		await settle()

		expect(part(root, 'header').dataset.marker).toBe('B')
		expect(paintLegacy).not.toHaveBeenCalled()

		root.setAttribute('data-label', 'Updated')
		await settle()

		expect(paintLegacy.mock.calls).toEqual([
			['header', 'Updated'],
			[7, 'Updated'],
		])
	})

	it.each(appendSlots)(
		'keeps slotted(%s) current across native replacement, removal and insertion',
		async (name) => {
			const { root, originals } = mount()
			const target = part(root, name)
			const fallback = part(target, `${name}-fallback`)
			const original = originals.get(name)
			if (!original) throw new Error('Missing original declaration')

			expect(original.parentNode).toBe(target)
			expect(target.dataset.marker).toBe('A')
			expect(fallback.hidden).toBe(true)

			const otherName = name === 'header' ? 'footer' : 'header'
			const other = part(root, otherName)
			const sample = part(root, 'sample-label')
			const internalTemplate = part(root, 'internal-template')
			sample.focus()

			root.setAttribute('data-label', 'Updated')
			await settle()

			expect(part(root, 'sample-label')).toBe(sample)
			expect(sample.textContent).toBe('Updated')
			expect(document.activeElement).toBe(sample)

			paintSlot.mockClear()

			const replacement = declaration(name, 'B')
			original.replaceWith(replacement)
			await settle()

			expect(target.dataset.marker).toBe('B')
			expect(target.querySelectorAll('template')).toHaveLength(1)
			expect(part(root, otherName)).toBe(other)
			expect(originals.get(otherName)?.parentNode).toBe(other)
			expect(part(root, 'internal-template')).toBe(internalTemplate)
			expect(internalTemplate.parentNode).toBe(root)
			expect(part(root, 'sample-label')).toBe(sample)
			expect(document.activeElement).toBe(sample)
			expect(paintSlot.mock.calls).toEqual([[root, name]])

			replacement.remove()
			await settle()

			expect(target.dataset.marker).toBe('')
			expect(fallback.hidden).toBe(false)

			const reinstalled = declaration(name, 'C')
			root.append(reinstalled)
			await settle()

			expect(reinstalled.parentNode).toBe(target)
			expect(target.dataset.marker).toBe('C')
			expect(fallback.hidden).toBe(true)
		},
	)

	it('projects a first declaration into each initially empty slot', async () => {
		const { root } = mount([])
		const header = declaration('header', 'A')
		const footer = declaration('footer', 'A')
		const sample = declaration('item', 'A')

		expect(part(root, 'header-fallback').hidden).toBe(false)
		expect(part(root, 'footer-fallback').hidden).toBe(false)
		expect(part(root, 'item-fallback').hidden).toBe(false)

		root.append(sample, footer, header)
		await settle()

		expect(header.parentNode).toBe(part(root, 'header'))
		expect(footer.parentNode).toBe(part(root, 'footer'))
		expect(sample.parentNode).toBeNull()
		expect(part(root, 'sample-label').textContent).toBe('Initial')
		expect(part(root, 'header-fallback').hidden).toBe(true)
		expect(part(root, 'footer-fallback').hidden).toBe(true)
		expect(part(root, 'item-fallback').hidden).toBe(true)
	})

	it('replaces and clears a detached sample while retiring its old bindings', async () => {
		const { root, originals } = mount()
		const original = part(root, 'sample-label')
		const fallback = part(root, 'item-fallback')
		const header = part(root, 'header')
		const footer = part(root, 'footer')

		expect(originals.get('item')?.parentNode).toBeNull()
		expect(original.dataset.marker).toBe('A')
		expect(original.textContent).toBe('Initial')
		expect(part(root, 'scope-guard').textContent).toBe('restricted')

		const replacement = declaration('item', 'B')
		root.setAttribute('data-label', 'Updated B')
		setSlotTemplate(root, 'item', replacement)
		await settle()

		const current = part(root, 'sample-label')
		expect(replacement.parentNode).toBeNull()
		expect(current.dataset.marker).toBe('B')
		expect(current.textContent).toBe('Updated B')
		expect(original.isConnected).toBe(false)
		expect(original.textContent).toBe('Initial')
		expect(part(root, 'scope-guard').textContent).toBe('restricted')
		expect(part(root, 'header')).toBe(header)
		expect(part(root, 'footer')).toBe(footer)
		expect(originals.get('header')?.parentNode).toBe(header)
		expect(originals.get('footer')?.parentNode).toBe(footer)

		setSlotTemplate(root, 'item', null)
		root.setAttribute('data-label', 'Cleared')
		await settle()

		expect(root.querySelector('[data-part="sample-label"]')).toBeNull()
		expect(fallback.hidden).toBe(false)
		expect(current.isConnected).toBe(false)
		expect(current.textContent).toBe('Updated B')

		setSlotTemplate(root, 'item', declaration('item', 'C'))
		await settle()

		const reinstalled = part(root, 'sample-label')
		expect(reinstalled.dataset.marker).toBe('C')
		expect(reinstalled.textContent).toBe('Cleared')
		expect(part(root, 'scope-guard').textContent).toBe('restricted')
		expect(fallback.hidden).toBe(true)
		expect(readSecret).not.toHaveBeenCalled()
	})

	it.each(['header', 'host'] as const)(
		'preserves slot declaration order when two slots append into the %s',
		async (sharedAppend) => {
			const { root, originals } = mount(['footer', 'header', 'item'], { sharedAppend })
			const target = sharedAppend === 'host' ? root : part(root, sharedAppend)
			const footer = originals.get('footer')
			const declarations = () =>
				Array.from(target.querySelectorAll(':scope > template[data-marker]'))

			expect(declarations()).toEqual([originals.get('header'), footer])

			const replacement = declaration('header', 'B')
			setSlotTemplate(root, 'header', replacement)
			await settle()

			expect(declarations()).toEqual([replacement, footer])

			setSlotTemplate(root, 'header', null)
			await settle()

			expect(declarations()).toEqual([footer])

			const late = declaration('header', 'C')
			root.append(late)
			await settle()

			expect(declarations()).toEqual([late, footer])
			expect(part(root, 'internal-template').parentNode).toBe(root)
		},
	)

	it('projects a registered append declaration back to its target after reinsertion into the host', async () => {
		const { root, originals } = mount()
		const header = part(root, 'header')
		const original = originals.get('header')
		if (!original) throw new Error('Missing header declaration')

		expect(original.parentNode).toBe(header)

		root.append(original)
		await settle()

		expect(original.parentNode).toBe(header)
		expect(header.dataset.marker).toBe('A')
		expect(header.querySelectorAll('template')).toHaveLength(1)
	})

	it('detaches an already registered sample when reinserted into the host', async () => {
		const { root, originals } = mount()
		const original = originals.get('item')
		const rendered = part(root, 'sample-label')
		if (!original) throw new Error('Missing sample declaration')

		expect(original.parentNode).toBeNull()

		paintSlot.mockClear()

		root.append(original)
		await settle()

		expect(original.parentNode).toBeNull()
		expect(part(root, 'sample-label')).toBe(rendered)
		expect(root.querySelectorAll('[data-part="sample-label"]')).toHaveLength(1)
		expect(paintSlot).not.toHaveBeenCalled()
	})

	it('keeps pending declarations on reconnect and paints each later change once', async () => {
		const { root, originals } = mount()
		const header = part(root, 'header')
		const original = originals.get('header')
		if (!original) throw new Error('Missing header declaration')

		paintSlot.mockClear()

		const replacement = declaration('header', 'B')
		original.replaceWith(replacement)
		root.remove()
		setSlotTemplate(root, 'item', declaration('item', 'B'))
		root.setAttribute('data-label', 'Reconnected')
		await settle()

		expect(paintSlot).not.toHaveBeenCalled()

		document.body.append(root)
		await settle()

		expect(part(root, 'header')).toBe(header)
		expect(header.dataset.marker).toBe('B')
		expect(part(root, 'sample-label').dataset.marker).toBe('B')
		expect(part(root, 'sample-label').textContent).toBe('Reconnected')

		paintSlot.mockClear()

		replacement.replaceWith(declaration('header', 'C'))
		await settle()

		expect(header.dataset.marker).toBe('C')
		expect(header.querySelectorAll('template')).toHaveLength(1)
		expect(root.querySelectorAll('[data-part="sample-label"]')).toHaveLength(1)
		expect(paintSlot.mock.calls).toEqual([[root, 'header']])
	})
})
