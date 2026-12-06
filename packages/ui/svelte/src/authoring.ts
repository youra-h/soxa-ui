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
 * markup. Call them in the component script, as the ready components do.
 * Presentation components accept `binding` and `props`; they render the same
 * markup without creating another model or adapter.
 */
export type { ButtonProps } from './components/button/base.component'
export { setupButton, type TButtonBinding } from './components/button/setup.component'
export type { AccordionProps } from './components/accordion/base.component'
export { setupAccordion, type TAccordionBinding } from './components/accordion/setup.component'
export type { AccordionItemProps } from './components/accordion/item/base.component'
export {
	setupAccordionItem,
	type TAccordionItemBinding,
} from './components/accordion/item/setup.component'

export { default as ButtonTemplate } from './components/button/ButtonTemplate.svelte'

export { default as AccordionTemplate } from './components/accordion/AccordionTemplate.svelte'

export { default as AccordionItemTemplate } from './components/accordion/item/AccordionItemTemplate.svelte'
