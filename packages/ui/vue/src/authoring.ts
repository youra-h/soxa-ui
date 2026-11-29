/** Vue adapter building blocks for components authored outside Soxa UI. */
export { createVueAdapterContext } from './adapter/common/createVueAdapterContext'
export { useAdapter, type TBinding } from './adapter/runtime/useAdapter'
export { useProps } from './adapter/static/useProps'
export { useEmits } from './adapter/static/useEmits'
export { useExpose, type TClosedComponent } from './adapter/static/useExpose'
