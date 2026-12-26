import { SliderCollectionItemDescriptor, SliderItemDescriptor } from '@soxa-ui/setup'
import type { ISliderItem, TSliderItemCollectionFacade } from '@soxa-ui/core'
import {
	ElementBase,
	defineElement,
	type TElementClassOf,
	type TElementType,
} from '../../../adapter'
import { setupSliderItem } from './setup.component'
import { sliderItemTemplate } from './slider-item.template'

export const TSliderItemElement: TElementClassOf<
	typeof HTMLSpanElement,
	typeof SliderItemDescriptor,
	ISliderItem,
	TSliderItemCollectionFacade
> = ElementBase(HTMLSpanElement, {
	descriptor: SliderItemDescriptor,
	facade: SliderCollectionItemDescriptor,
	template: sliderItemTemplate,
	root: { strategy: 'host', sets: ['attrs', 'dataset'], style: 'slider_rangeStyle' },
	setup: setupSliderItem,
})

defineElement('so-slider-item', TSliderItemElement, 'span')

export type TSliderItemElementProps = TElementType<typeof TSliderItemElement>
