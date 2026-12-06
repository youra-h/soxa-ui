/** React adapter building blocks for components authored outside Soxa UI. */
export {
	useComponent,
	renderSlot,
	toAriaProps,
	toRootProps,
	Elevate,
	type TSlotContent,
} from './adapter'

/**
 * Layers of ready components: `useSetup*` wires the model and returns the
 * binding, `render*` is the Soxa markup over a binding. Combine them with own
 * markup or an own setup hook that returns the same binding shape.
 */
export type { ButtonProps } from './components/button/base.component'
export { useSetupButton } from './components/button/setup.component'
export { renderButton, type TButtonBinding } from './components/button/Button'
export type { AccordionProps } from './components/accordion/base.component'
export { useSetupAccordion } from './components/accordion/setup.component'
export { renderAccordion, type TAccordionBinding } from './components/accordion/Accordion'
export type { AccordionItemProps } from './components/accordion/item/base.component'
export { useSetupAccordionItem } from './components/accordion/item/setup.component'
export { renderAccordionItem, type TAccordionItemBinding } from './components/accordion/item/Item'
