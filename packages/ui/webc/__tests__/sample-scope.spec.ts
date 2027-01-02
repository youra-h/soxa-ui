import { afterEach, expect, it, vi } from 'vitest'
import * as setup from '@soxa-ui/setup'
import * as webc from '@soxa-ui/webc/authoring'
import { bareContext } from './template-context'

const owners = [
	'Accordion',
	'Breadcrumbs',
	'Calendar',
	'DatePicker',
	'FileUpload',
	'ListBox',
	'Menu',
	'MenuSubmenu',
	'Pagination',
	'RadioGroup',
	'Rating',
	'Select',
	'Slider',
	'Stepper',
	'Table',
	'TableRow',
	'Tabs',
	'Tags',
	'Toasts',
	'ToggleGroup',
	'Tree',
] as const

type TOwner = (typeof owners)[number]

afterEach(() => {
	document.body.replaceChildren()
})

/** Discover the actual sample targets, including the receivers of forwarded templates. */
function sampleNames(owner: TOwner) {
	const key = (owner[0].toLowerCase() +
		owner.slice(1) +
		'Template') as `${Uncapitalize<TOwner>}Template`
	const root = document.createElement('div')
	const { slots } = webc[key].create(root, bareContext<never, never>(root))

	return Object.keys(slots).filter((name) => slots[name].mode === 'sample')
}

it.each(owners)('%s compiles only the roots of each sample descriptor', (owner) => {
	const descriptor = setup[`${owner}Descriptor`]
	const names = sampleNames(owner)
	const declared = descriptor().slots
	const keys = [
		...new Set(declared.flatMap((slot) => Object.keys(slot.scope ?? {}))),
		'forbidden',
	]
	const read = vi.fn(() => 'unexpected')
	const scope = Object.defineProperty(
		Object.fromEntries(keys.map((key) => [key, key])),
		'forbidden',
		{ get: read },
	)
	const results = new Map<string, DocumentFragment>()

	// Isolate the adapter's sample lifecycle from the data and setup of each component.
	const Probe = webc.ElementBase(HTMLButtonElement, {
		descriptor,
		setup: webc.setupButton,
		template: {
			create: () => ({
				slots: Object.fromEntries(names.map((name) => [name, { mode: 'sample' as const }])),
			}),
			bindings: [
				webc.bind([], (ctx) => {
					for (const name of names) {
						const copy = ctx.sample(name)

						if (!copy) throw new Error('Missing sample ' + name)

						webc.bindSample(copy)?.(scope)
						results.set(name, copy)
					}
				}),
			],
		},
	})
	const tag = 'so-scope-' + owner.toLowerCase()
	webc.defineElement(tag, Probe, 'button')
	const host = document.createElement('button', { is: tag })
	const fields = keys
		.map(
			(key) =>
				`<b data-bind="${key}" data-bind-attr="title:${key}" data-bind-style="--probe:${key}"></b>`,
		)
		.join('')
	host.innerHTML = names.map((name) => `<template slot="${name}">${fields}</template>`).join('')

	document.body.append(host)

	expect(names.length).toBeGreaterThan(0)
	expect(results.size).toBe(names.length)
	expect(read).not.toHaveBeenCalled()

	for (const [name, copy] of results) {
		const slot = declared.find((candidate) => candidate.name === name)
		const expected = Object.keys(slot?.scope ?? {}).sort()
		const nodes = [...copy.querySelectorAll('b')]

		expect(expected.length, name).toBeGreaterThan(0)
		expect(
			nodes
				.map((node) => node.textContent)
				.filter(Boolean)
				.sort(),
			name,
		).toEqual(expected)
		expect(
			nodes
				.map((node) => node.title)
				.filter(Boolean)
				.sort(),
			name,
		).toEqual(expected)
		expect(
			nodes
				.map((node) => node.style.getPropertyValue('--probe'))
				.filter(Boolean)
				.sort(),
			name,
		).toEqual(expected)
	}
})
