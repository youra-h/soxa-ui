import type { ISplitterPanel } from '@soxa-ui/core'
import { type ITemplate } from '../../../adapter'

export const splitterPanelTemplate: ITemplate<ISplitterPanel> = {
	create: (root) => {
		return { slots: { default: { mode: 'append', node: root } } }
	},
	bindings: [],
}
