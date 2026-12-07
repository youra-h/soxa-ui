import type { ISidebarItem } from '@soxa-ui/core'
import { SidebarItemDescriptor } from '@soxa-ui/setup'
import {
	defineElement,
	ElementBase,
	type TElementClassOf,
	type TElementType,
} from '../../../adapter'
import { setupSidebarItem } from './setup.component'
import { sidebarItemTemplate } from './sidebar-item.template'

export const TSidebarItemElement: TElementClassOf<
	typeof HTMLButtonElement,
	typeof SidebarItemDescriptor,
	ISidebarItem
> = ElementBase(HTMLButtonElement, {
	descriptor: SidebarItemDescriptor,
	template: sidebarItemTemplate,
	setup: setupSidebarItem,
})

const TSidebarLinkElement: TElementClassOf<
	typeof HTMLAnchorElement,
	typeof SidebarItemDescriptor,
	ISidebarItem
> = ElementBase(HTMLAnchorElement, {
	descriptor: SidebarItemDescriptor,
	template: sidebarItemTemplate,
	setup: setupSidebarItem,
})

defineElement('so-sidebar-item', TSidebarItemElement, 'button')
defineElement('so-sidebar-link', TSidebarLinkElement, 'a')
export type TSidebarItemElementProps = TElementType<typeof TSidebarItemElement>
