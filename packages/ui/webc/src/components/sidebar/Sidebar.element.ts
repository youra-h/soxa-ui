import type { ISidebar } from '@soxa-ui/core'
import { SidebarDescriptor } from '@soxa-ui/setup'
import { defineElement, ElementBase, type TElementClassOf, type TElementType } from '../../adapter'
import './item'
import { setupSidebar } from './setup.component'
import { sidebarTemplate } from './sidebar.template'

export const TSidebarElement: TElementClassOf<
	typeof HTMLElement,
	typeof SidebarDescriptor,
	ISidebar
> = ElementBase(HTMLElement, {
	descriptor: SidebarDescriptor,
	template: sidebarTemplate,
	setup: setupSidebar,
})

defineElement('so-sidebar', TSidebarElement, 'aside')
export type TSidebarElementProps = TElementType<typeof TSidebarElement>
