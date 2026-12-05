/** Svelte adapter building blocks for components authored outside Soxa UI. */
export {
	createSvelteAdapterContext,
	useAdapter,
	Dynamic,
	toRootProps,
	clickAction,
} from './adapter'

/**
 * Setups of ready components: wire the model and return the binding for own
 * markup. Call them in the component script, as the ready components do. A
 * Svelte template is not separable from its component, so the Soxa markup is
 * reused only through the ready component itself.
 */
export type { ButtonProps } from './components/button/base.component'
export { setupButton } from './components/button/setup.component'
export type { AccordionProps } from './components/accordion/base.component'
export { setupAccordion } from './components/accordion/setup.component'
export type { AccordionItemProps } from './components/accordion/item/base.component'
export { setupAccordionItem } from './components/accordion/item/setup.component'
