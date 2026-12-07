import type { IStepperContent } from '@soxa-ui/core'
import { bind, type ITemplate } from '../../../adapter'

export const stepperContentTemplate: ITemplate<IStepperContent> = {
	create: (root) => ({ slots: { default: { mode: 'append', node: root } } }),
	bindings: [bind('active', ({ state, showSlot }) => showSlot('default', state.active === true))],
}
