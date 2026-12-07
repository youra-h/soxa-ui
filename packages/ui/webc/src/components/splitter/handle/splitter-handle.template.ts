import type { ISplitterHandle } from '@soxa-ui/core'
import { bind, type ITemplate } from '../../../adapter'

const grips = new WeakMap<HTMLElement, HTMLElement>()

export const splitterHandleTemplate: ITemplate<ISplitterHandle> = {
	create: (root) => {
		const grip = root.ownerDocument.createElement('span')
		grip.className = 'so-splitter__grip'
		grip.setAttribute('aria-hidden', 'true')
		grips.set(root, grip)

		return { slots: { icon: { mode: 'append', node: grip } } }
	},
	bindings: [
		bind('thumbShown', ({ root, state }) => {
			const grip = grips.get(root)

			if (!grip) return

			if (!state.thumbShown) grip.remove()
			else if (grip.parentNode !== root) root.append(grip)
		}),
	],
}
