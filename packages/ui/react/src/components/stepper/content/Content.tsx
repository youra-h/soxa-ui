import type { ElementType, ReactElement } from 'react'
import { renderSlot, toRootProps } from '../../../adapter'
import { useSetupStepperContent } from './setup.component'
import type { StepperContentProps } from './base.component'

export function StepperContent(props: StepperContentProps): ReactElement | null {
	return renderStepperContent(useSetupStepperContent(props), props)
}

export type TStepperContentBinding = Pick<
	ReturnType<typeof useSetupStepperContent>,
	'ref' | 'forwardProps' | 'state'
>

export function renderStepperContent(
	{ ref, forwardProps, state }: TStepperContentBinding,
	props: StepperContentProps,
): ReactElement | null {
	const { rendered, active, tag, attrs, dataset, aria } = state

	if (!rendered || !active) return null

	const Tag = tag as ElementType

	return (
		<Tag {...toRootProps(ref, state, [attrs, dataset, aria], forwardProps)}>
			{renderSlot(props.children)}
		</Tag>
	)
}
