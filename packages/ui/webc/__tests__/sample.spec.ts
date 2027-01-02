import { describe, expect, it, vi } from 'vitest'
import { bindSample } from '@soxa-ui/webc/authoring'

function sample(markup: string) {
	const template = document.createElement('template')
	template.innerHTML = markup

	const copy = template.content.cloneNode(true) as DocumentFragment
	const update = bindSample(copy)
	const host = document.createElement('div')
	host.append(copy)

	if (!update) throw new Error('Expected bindings')

	return { host, update }
}

describe('public sample bindings', () => {
	it('rejects executable targets, paths and style tokens', () => {
		const { host, update } = sample(
			'<a data-bind="name" data-bind-attr="OnClick:name;href:name;style:name;data-bind:name;title:constructor.name;lang:__proto__.name;dir:method" data-bind-style="--marker:name;background-image:name;position:name"></a><script data-bind="name"></script><style data-bind="name"></style>',
		)
		const link = host.querySelector('a')

		if (!link) throw new Error('Missing link')

		const method = vi.fn()

		for (const name of [
			'url(https://example.org)',
			'u\\72l(x)',
			'var(--unsafe, url(x))',
			'var(--unsafe) url(x)',
			'red;display:none',
			'expression(alert(1))',
			'image-set("x")',
		]) {
			update({ name, method })

			expect(link.textContent).toBe(name)
			expect(link.getAttributeNames()).toEqual([
				'data-bind',
				'data-bind-attr',
				'data-bind-style',
			])
			expect(host.querySelector('script')?.textContent).toBe('')
			expect(host.querySelector('style')?.textContent).toBe('')
		}

		expect(method).not.toHaveBeenCalled()
	})

	it('clears previous SVG paint and custom properties when the next value is unsafe', () => {
		const { host, update } = sample(
			'<svg><path data-bind-style="fill:color;stroke:color;--marker:marker"></path></svg>',
		)
		const path = host.querySelector('path')

		if (!path) throw new Error('Missing path')

		update({ color: '#123456', marker: '#123456' })

		for (const name of ['fill', 'stroke', '--marker']) {
			expect(path.style.getPropertyValue(name)).not.toBe('')
		}

		update({ color: 'var(--x)', marker: 'url(x)' })

		expect(path.style.length).toBe(0)
	})

	it('leaves static samples and nested controls alone', () => {
		expect(bindSample(document.createDocumentFragment())).toBeUndefined()

		const { host, update } = sample(
			'<div data-bind="name"><button data-bind="name"></button></div>',
		)
		const button = host.querySelector('button')

		update({ name: 'Keep' })

		expect(host.querySelector('button')).toBe(button)
		expect(button?.textContent).toBe('Keep')
	})
})
