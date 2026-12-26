import { withParts } from '@soxa-ui/setup'
import { Slider as SliderComponent } from './Slider'
import { SliderItem } from './item'

export * from './base.component'
export { setupSlider } from './setup.component'
export * from './item'

export const Slider = withParts(SliderComponent, { Item: SliderItem })
