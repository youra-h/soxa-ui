import type { ISidebar } from '@soxa-ui/core'
import { bind, type ITemplate } from '../../adapter'

export const sidebarTemplate: ITemplate<ISidebar> = {
	create: (root) => {
		const content = root.ownerDocument.createElement('div')
		content.className = 'so-sidebar__content'
		root.append(content)
		return { slots: { default: { mode: 'append', node: content } } }
	},
	bindings: [
		bind('offcanvasHidden', ({ content, state }) => {
			content.toggleAttribute('inert', state.offcanvasHidden === true)
		}),
	],
}
