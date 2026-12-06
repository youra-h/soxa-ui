import type { IComponentContract } from '@soxa-ui/setup'
import type { ComponentPublicInstance } from 'vue'
import type { TBinding as TAdapterBinding } from './adapter/runtime/useAdapter'
import type { TClosedComponent as TAdapterClosedComponent } from './adapter/static/useExpose'

/** Vue adapter building blocks for components authored outside Soxa UI. */
export { createVueAdapterContext } from './adapter/common/createVueAdapterContext'
export { useAdapter } from './adapter/runtime/useAdapter'
export { useProps } from './adapter/static/useProps'
export { useEmits } from './adapter/static/useEmits'
export { useExpose } from './adapter/static/useExpose'

/**
 * Layers of ready components. `Base*` with `props*`/`emits*` is the contract,
 * `Setup*` wires the model and returns the binding, and the ready component is
 * the template. Own markup over a Soxa setup: `{ ...SetupButton, template }`;
 * the Soxa markup over an own setup: `{ ...Button, setup }`. Prefer the spread
 * to `extends`: Vue ignores `expose` from `extends` and warns about it.
 */
export {
	default as BaseButton,
	propsButton,
	emitsButton,
	type ButtonProps,
} from './components/button/base.component'
export { default as SetupButton, useSetupButton } from './components/button/setup.component'
export { Button as ButtonTemplate } from './components/button'
export {
	default as BaseAccordion,
	propsAccordion,
	emitsAccordion,
	type AccordionProps,
} from './components/accordion/base.component'
export {
	default as SetupAccordion,
	useSetupAccordion,
} from './components/accordion/setup.component'
export { Accordion as AccordionTemplate } from './components/accordion'
export {
	default as BaseAccordionItem,
	propsAccordionItem,
	emitsAccordionItem,
	type AccordionItemProps,
} from './components/accordion/item/base.component'
export {
	default as SetupAccordionItem,
	useSetupAccordionItem,
} from './components/accordion/item/setup.component'
export { AccordionItem as AccordionItemTemplate } from './components/accordion/item'

// Keep declaration emit for existing components on the original adapter types.
export type TBinding<C extends IComponentContract, TProps> = TAdapterBinding<C, TProps>
export type TClosedComponent<TComponent extends new (...args: any[]) => ComponentPublicInstance> =
	TAdapterClosedComponent<TComponent>
