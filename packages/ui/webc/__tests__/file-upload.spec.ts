import { expect, it } from 'vitest'
import { fileUploadTemplate } from '../src/components/file-upload/file-upload.template'
import { bareContext } from './template-context'

it('binds native file getters in progress samples and updates a retained card', () => {
	const root = document.createElement('div')
	const template = document.createElement('template')
	template.innerHTML =
		'<span class="probe" data-bind="file.name" data-bind-attr="data-file:id"></span>'

	const row = {
		id: 42,
		file: new File(['one'], 'one.txt', { type: 'text/plain' }),
		extension: 'TXT',
		sizeText: '3 byte',
		removeLabel: 'Remove one.txt',
	}
	const ctx = {
		...bareContext<never, unknown>(root),
		sample: () => template.content.cloneNode(true) as DocumentFragment,
		state: { names_rows: [row] },
	}
	const binding = fileUploadTemplate.bindings.find(({ props }) => props.includes('names_rows'))

	if (!binding) throw new Error('Missing file rows binding')

	fileUploadTemplate.create(root, ctx)
	binding.apply(ctx)
	const sample = root.querySelector('.probe')

	expect(sample?.textContent).toBe('one.txt')
	expect(sample?.getAttribute('data-file')).toBe('42')

	ctx.state.names_rows = [{ ...row, file: new File(['two'], 'two.txt') }]
	binding.apply(ctx)

	expect(root.querySelector('.probe')).toBe(sample)
	expect(sample?.textContent).toBe('two.txt')
})
