import type { ISplitter } from '@soxa-ui/core'
import { type ITemplate } from '../../adapter'

export const splitterTemplate: ITemplate<ISplitter> = {
	create: (root) => {
		return { slots: { default: { mode: 'append', node: root } } }
	},
	bindings: [],
}
