import { StepperContentDescriptor } from '@soxa-ui/setup'
import type { IStepperContent } from '@soxa-ui/core'
import {
	ElementBase,
	defineElement,
	type TElementClassOf,
	type TElementType,
} from '../../../adapter'
import { setupStepperContent } from './setup.component'
import { stepperContentTemplate } from './stepper-content.template'

export const TStepperContentElement: TElementClassOf<
	typeof HTMLDivElement,
	typeof StepperContentDescriptor,
	IStepperContent
> = ElementBase(HTMLDivElement, {
	descriptor: StepperContentDescriptor,
	root: { strategy: 'host', sets: ['attrs', 'dataset', 'aria'], shownBy: 'active' },
	template: stepperContentTemplate,
	setup: setupStepperContent,
})

defineElement('so-stepper-content', TStepperContentElement, 'div')

export type TStepperContentElementProps = TElementType<typeof TStepperContentElement>
