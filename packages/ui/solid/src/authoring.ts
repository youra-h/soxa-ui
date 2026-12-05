/** Solid adapter building blocks for components authored outside Soxa UI. */
export {
	createSolidAdapterContext,
	useAdapter,
	Root,
	createRootProps,
	createPartProps,
	clickAction,
	Elevate,
	renderSlot,
	type TSlotContent,
} from './adapter'

/**
 * Layers of ready components: `setup*` wires the model and returns the
 * binding, `render*` is the Soxa markup over a binding. Combine them with own
 * markup or an own setup that returns the same binding shape.
 */
export type { ButtonProps } from './components/button/base.component'
export { setupButton } from './components/button/setup.component'
export { renderButton, type TButtonBinding } from './components/button/Button'
export type { AccordionProps } from './components/accordion/base.component'
export { setupAccordion } from './components/accordion/setup.component'
export { renderAccordion, type TAccordionBinding } from './components/accordion/Accordion'
export type { AccordionItemProps } from './components/accordion/item/base.component'
export { setupAccordionItem } from './components/accordion/item/setup.component'
export { renderAccordionItem, type TAccordionItemBinding } from './components/accordion/item/Item'
