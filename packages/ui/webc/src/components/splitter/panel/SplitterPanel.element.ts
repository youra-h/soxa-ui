import type { ISplitterPanel } from '@soxa-ui/core'
import { SplitterPanelDescriptor } from '@soxa-ui/setup'
import { ElementBase, type TElementClassOf, type TElementType } from '../../../adapter'
import { setupSplitterPanel } from './setup.component'
import { splitterPanelTemplate } from './splitter-panel.template'

export const TSplitterPanelElement: TElementClassOf<
	typeof HTMLDivElement,
	typeof SplitterPanelDescriptor,
	ISplitterPanel
> = ElementBase(HTMLDivElement, {
	descriptor: SplitterPanelDescriptor,
	template: splitterPanelTemplate,
	root: { strategy: 'host', style: 'panelStyle' },
	setup: setupSplitterPanel,
})

export type TSplitterPanelElementProps = TElementType<typeof TSplitterPanelElement>
