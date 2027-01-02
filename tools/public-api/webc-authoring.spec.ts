// @vitest-environment jsdom

import { expect, it } from 'vitest'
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

it('updates a mounted chart legend and clears missing scalar values', () => {
	const { host, update } = sample(
		'<strong data-bind="item.raw.label" data-bind-attr="data-selected:item.pressed; aria-label:item.raw.label" data-bind-style="--marker:item.color;background-color:item.color"></strong>',
	)
	const node = host.querySelector('strong')

	if (!node) throw new Error('Missing legend item')

	const label = '<img src=x onerror=alert(1)>'

	update({ item: { raw: { label }, pressed: false, color: '#123456' } })

	expect(node.childElementCount).toBe(0)
	expect(node.textContent).toBe(label)
	expect(node.getAttribute('aria-label')).toBe(label)
	expect(node.dataset.selected).toBe('false')
	expect(node.style.getPropertyValue('--marker')).toBe('#123456')
	expect(node.style.backgroundColor).toBe('rgb(18, 52, 86)')

	update({ item: { color: 'var(--sop-chart-1)' } })

	expect(node.style.getPropertyValue('--marker')).toBe('var(--sop-chart-1)')
	expect(node.style.backgroundColor).toBe('var(--sop-chart-1)')

	update({ item: { raw: { label: 0 } } })

	expect(host.firstChild).toBe(node)
	expect(node.textContent).toBe('0')
	expect(node.hasAttribute('data-selected')).toBe(false)
	expect(node.style.length).toBe(0)
})
