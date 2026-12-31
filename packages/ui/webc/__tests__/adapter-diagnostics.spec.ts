import { describe, expect, it } from 'vitest'
import { IconDescriptor } from '@soxa-ui/setup'
import { defineElement } from '../src/adapter/runtime/defineElement'
import { ElementBase } from '../src/adapter/runtime/element.base'
import type { TRootSpec } from '../src/adapter/runtime/root'
import { connecting } from '../src/adapter/runtime/waiting'
import { createItem } from '../src/adapter/template/parts'
import type { TTemplateParts } from '../src/adapter/template/types'
import { setupIcon } from '../src/components/icon/setup.component'

function elementWith(root: TRootSpec, parts: TTemplateParts = { slots: {} }) {
	return ElementBase(HTMLSpanElement, {
		descriptor: IconDescriptor,
		template: { create: () => parts, bindings: [] },
		root,
		setup: setupIcon,
	})
}

describe('root diagnostics', () => {
	it('identifies the missing descriptor prop for fieldId', () => {
		expect(() => elementWith({ strategy: 'host', fieldId: true })).toThrow(
			/^\[soxa\] .*fieldId.*descriptor.*"id" prop/,
		)
	})

	it.each([
		['root', { strategy: 'wrapped' }, /^\[soxa\] .*"root".*wrapped.*template/],
		['control', { strategy: 'host', control: true }, /^\[soxa\] .*"control".*template/],
		['companion', { strategy: 'host' }, /^\[soxa\] .*companion.*root.*teleport/],
	] as const)('identifies a mismatch between the root spec and %s', (part, root, message) => {
		const parts =
			part === 'companion'
				? { slots: {}, companion: document.createElement('div') }
				: undefined
		const Element = elementWith(root, parts)

		defineElement(`so-test-mismatch-${part}`, Element, 'span')
		const element = createItem(document, Element)

		// Drain the connection queue outside the DOM callback so the test can catch the error.
		try {
			expect(() => connecting(() => document.body.append(element))).toThrow(message)
		} finally {
			element.remove()
		}
	})
})

describe('template part diagnostics', () => {
	it('suggests importing the module that registers the part', () => {
		const Part = elementWith({ strategy: 'host' })

		expect(() => createItem(document, Part)).toThrow(/^\[soxa\] .*registered.*Import.*module/)
	})

	it('includes both the native tag and the registered name when another class owns the name', () => {
		const First = elementWith({ strategy: 'host' })
		const Second = elementWith({ strategy: 'host' })

		defineElement('so-test-duplicate-part', First, 'span')
		defineElement('so-test-duplicate-part', Second, 'span')

		expect(() => createItem(document, Second)).toThrow(
			/^\[soxa\] <span is="so-test-duplicate-part">.*class/,
		)
	})
})
