import { SliderCollectionDescriptor, SliderDescriptor } from '@soxa-ui/setup'
import type { ISlider } from '@soxa-ui/core'
import { useEmits, useProps } from '../../adapter'
import type { TEmits, TProps, UseProps } from '../../types/common'

export type SliderProps = UseProps<typeof SliderDescriptor, ISlider>

export const emitsSlider: TEmits = [
	...useEmits(SliderDescriptor()),
	...useEmits(SliderCollectionDescriptor()),
]
export const propsSlider: TProps = {
	...(useProps(SliderDescriptor()) as TProps),
	...(useProps(SliderCollectionDescriptor()) as TProps),
}

export default {
	name: 'BaseSlider',
	emits: emitsSlider,
	props: propsSlider,
}
