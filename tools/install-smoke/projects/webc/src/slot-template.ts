import { ButtonDescriptor } from '@soxa-ui/setup'
import {
	ElementBase,
	bindSlot,
	defineElement,
	setSlotTemplate,
	setupButton,
} from '@soxa-ui/webc/authoring'

/** Exercise named templates through the installed authoring entry in Chromium. */
export async function checkSlotTemplate() {
	const SampleButton = ElementBase(HTMLButtonElement, {
		descriptor: ButtonDescriptor,
		setup: setupButton,
		template: {
			create(root) {
				const output = document.createElement('span')
				root.append(output)

				return {
					slots: {
						leading: { mode: 'sample' },
						trailing: { mode: 'append', node: root },
					},
				}
			},
			bindings: [
				bindSlot('leading', ({ root, sample }) => {
					root.children[0].replaceChildren(sample('leading') ?? 'Save')
				}),
				bindSlot('trailing', ({ root, slotted }) => {
					const source = slotted('trailing')[0]
					root.title =
						source instanceof HTMLTemplateElement
							? (source.content.textContent ?? '')
							: ''
				}),
			],
		},
	})
	defineElement('demo-sample-button', SampleButton, 'button')

	const button = document.createElement('button', { is: 'demo-sample-button' })
	const label = document.createElement('template')
	label.slot = 'leading'
	label.content.append('First')
	button.append(label)
	document.body.append(button)

	const text = () => button.textContent
	if (label.parentNode || text() !== 'First') throw new Error('Sample was not projected')

	const next = document.createElement('template')
	next.content.append('Next')
	setSlotTemplate(button, 'leading', next)
	await Promise.resolve()

	if (text() !== 'Next') throw new Error('Sample was not replaced')

	setSlotTemplate(button, 'leading', null)
	await Promise.resolve()

	if (text() !== 'Save') throw new Error('Sample fallback was not restored')

	const hint = document.createElement('template')
	hint.slot = 'trailing'
	hint.content.append('First hint')
	button.append(hint)
	await new Promise(requestAnimationFrame)

	const title = () => button.title
	if (title() !== 'First hint') throw new Error('Late template was ignored')

	const replacement = document.createElement('template')
	replacement.slot = 'trailing'
	replacement.content.append('New hint')
	hint.replaceWith(replacement)
	await new Promise(requestAnimationFrame)

	if (title() !== 'New hint') throw new Error('Replacement was ignored')

	replacement.remove()
	await new Promise(requestAnimationFrame)

	if (title() || text() !== 'Save') throw new Error('Unexpected content after template removal')

	button.remove()
}
