import { SliderCollectionItemDescriptor, SliderItemDescriptor } from '@soxa-ui/setup'
import type { ISliderItem } from '@soxa-ui/core'
import { useEmits, useProps } from '../../../adapter'
import type { TProps, UseProps } from '../../../types/common'

export type SliderItemProps = UseProps<typeof SliderItemDescriptor, ISliderItem>

export const emitsSliderItem = useEmits(SliderItemDescriptor())
export const propsSliderItem = {
	...(useProps(SliderItemDescriptor()) as TProps),
	...(useProps(SliderCollectionItemDescriptor()) as TProps),
}

export default {
	name: 'BaseSliderItem',
	emits: emitsSliderItem,
	props: propsSliderItem,
}
