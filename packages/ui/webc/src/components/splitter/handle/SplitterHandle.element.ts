import type { ISplitterHandle } from '@soxa-ui/core'
import { SplitterHandleDescriptor } from '@soxa-ui/setup'
import { ElementBase, type TElementClassOf, type TElementType } from '../../../adapter'
import { setupSplitterHandle } from './setup.component'
import { splitterHandleTemplate } from './splitter-handle.template'

export const TSplitterHandleElement: TElementClassOf<
	typeof HTMLDivElement,
	typeof SplitterHandleDescriptor,
	ISplitterHandle
> = ElementBase(HTMLDivElement, {
	descriptor: SplitterHandleDescriptor,
	template: splitterHandleTemplate,
	root: { strategy: 'host' },
	setup: setupSplitterHandle,
})

export type TSplitterHandleElementProps = TElementType<typeof TSplitterHandleElement>
