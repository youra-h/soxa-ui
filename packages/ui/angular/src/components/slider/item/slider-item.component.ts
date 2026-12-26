import { Component, ChangeDetectionStrategy } from '@angular/core'
import type { ISliderItem } from '@soxa-ui/core'
import { TSliderItemSurface } from '../../../generated/slider-item.metadata'
import { setupSliderItem } from './setup.component'

@Component({
	selector: 'span[so-slider-item], [so-slider-item]',
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './slider-item.component.html',
})
export class TSliderItemComponent extends TSliderItemSurface<ISliderItem> {
	constructor() {
		super(setupSliderItem, {
			strategy: 'host',
			sets: ['attrs', 'dataset'],
			style: 'slider_rangeStyle',
		})
	}
}
