import { withParts } from '@soxa-ui/setup'
import type { TClosedComponent } from '../../adapter'
import SliderComponent from './Slider.vue'
import ItemComponent from './item/Item.vue'

const SliderOwner: TClosedComponent<typeof SliderComponent> = SliderComponent

export const SliderItem: TClosedComponent<typeof ItemComponent> = ItemComponent
export const Slider = withParts(SliderOwner, { Item: SliderItem })

export type { SliderProps } from './base.component'
export type { SliderItemProps } from './item/base.component'

export { default as BaseSlider, emitsSlider, propsSlider } from './base.component'
