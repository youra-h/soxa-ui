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

// Keep declaration emit for existing components on the original adapter types.
export type TBinding<C extends IComponentContract, TProps> = TAdapterBinding<C, TProps>
export type TClosedComponent<TComponent extends new (...args: any[]) => ComponentPublicInstance> =
	TAdapterClosedComponent<TComponent>
