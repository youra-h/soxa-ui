/**
 * `<span is="so-slider">` — ползунок: ручки на рельсе, заливка и метки. Тег
 * строчный: ползунок кладут в подпись `Label`. Набор корня — `rootAria`
 * (группа нескольких ручек), `aria` — полям ручек. docs/architecture.md,
 * Layer 8d, «Поле».
 */

import { SliderDescriptor, SliderCollectionDescriptor } from '@soxa-ui/setup'
import type { ISlider, TSliderCollectionFacade } from '@soxa-ui/core'
import { ElementBase, defineElement } from '../../adapter'
import type { TElementClassOf, TElementType } from '../../adapter'
import { sliderTemplate } from './slider.template'
import { setupSlider } from './setup.component'

export const TSliderElement: TElementClassOf<
	typeof HTMLSpanElement,
	typeof SliderDescriptor,
	ISlider,
	TSliderCollectionFacade
> = ElementBase(HTMLSpanElement, {
	descriptor: SliderDescriptor,
	facade: SliderCollectionDescriptor,
	template: sliderTemplate,
	root: { strategy: 'host', aria: 'rootAria' },
	setup: setupSlider,
})

defineElement('so-slider', TSliderElement, 'span')

export type TSliderElementProps = TElementType<typeof TSliderElement>
