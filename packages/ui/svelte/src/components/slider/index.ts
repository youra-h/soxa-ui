import { withParts } from '@soxa-ui/setup'
import SliderComponent from './Slider.svelte'
import { SliderItem } from './item'

export * from './base.component'
export { setupSlider } from './setup.component'
export * from './item'

export const Slider = withParts(SliderComponent, { Item: SliderItem })
