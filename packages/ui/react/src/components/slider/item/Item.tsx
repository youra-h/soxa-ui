import type { ElementType, ReactElement } from 'react'
import { toRootProps } from '../../../adapter'
import { useSetupSliderItem } from './setup.component'
import type { SliderItemProps } from './base.component'

export function SliderItem(props: SliderItemProps): ReactElement | null {
	return renderSliderItem(useSetupSliderItem(props))
}

export type TSliderItemBinding = Pick<
	ReturnType<typeof useSetupSliderItem>,
	'ref' | 'forwardProps' | 'state'
>

export function renderSliderItem({
	ref,
	forwardProps,
	state,
}: TSliderItemBinding): ReactElement | null {
	const { rendered, tag, dataset, attrs, slider_rangeStyle } = state

	if (!rendered) return null

	const Tag = tag as ElementType

	return <Tag {...toRootProps(ref, state, [attrs, dataset], forwardProps, slider_rangeStyle)} />
}
