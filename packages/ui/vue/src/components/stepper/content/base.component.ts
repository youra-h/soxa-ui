import { StepperContentDescriptor } from '@soxa-ui/setup'
import type { IStepperContent } from '@soxa-ui/core'
import { useEmits, useProps } from '../../../adapter'
import type { UseProps } from '../../../types/common'

export type StepperContentProps = UseProps<typeof StepperContentDescriptor, IStepperContent>
export const propsStepperContent = useProps(StepperContentDescriptor())
export const emitsStepperContent = useEmits(StepperContentDescriptor())

export default {
	props: propsStepperContent,
	emits: emitsStepperContent,
}
