import type { ISidebarItem } from '@soxa-ui/core'
import { bind, type ITemplate } from '../../../adapter'
import { TElementAttributes } from '../../../adapter/runtime/paint'

export const sidebarItemTemplate: ITemplate<ISidebarItem> = {
	create: (root) => {
		const leading = root.ownerDocument.createElement('span')
		leading.className = 'so-sidebar-item__leading'
		leading.setAttribute('aria-hidden', 'true')

		const label = root.ownerDocument.createElement('span')
		label.className = 'so-sidebar-item__text'
		root.append(leading, label)

		return {
			slots: {
				leading: { mode: 'append', node: leading },
				default: { mode: 'append', node: label },
			},
		}
	},
	bindings: [
		bind(['disabled', 'href'], ({ root, state }) => {
			// A native href can be written while disabled, before there is a reflected href to remove.
			if (root instanceof HTMLAnchorElement && state.disabled)
				TElementAttributes.of(root).removeInput('href')
		}),
		bind('text', ({ content, state, hasSlot, root }) => {
			if (!hasSlot('default')) content.textContent = state.text ?? ''
			root.title = state.text ?? ''
		}),
	],
}
