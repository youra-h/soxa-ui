/** Web Components adapter building blocks for components authored outside Soxa UI. */
export { ElementBase, defineElement, createWebcAdapterContext, useAdapter, bind } from './adapter'
export type { ITemplate, TElementClassOf, TElementType, TUpdateListener } from './adapter'

/**
 * Layers of ready components: `setup*` wires the model and `*Template` is the
 * Soxa markup. Pass either to `defineElement` next to an own counterpart.
 */
export { setupButton } from './components/button/setup.component'
export { buttonTemplate } from './components/button/button.template'
export { setupAccordion } from './components/accordion/setup.component'
export { accordionTemplate } from './components/accordion/accordion.template'
export { setupAccordionItem } from './components/accordion/item/setup.component'
export { accordionItemTemplate } from './components/accordion/item/accordion-item.template'
