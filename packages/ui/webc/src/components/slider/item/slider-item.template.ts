import type { ISliderItem, TSliderItemCollectionFacade } from '@soxa-ui/core'
import type { ITemplate } from '../../../adapter'

export const sliderItemTemplate: ITemplate<ISliderItem, TSliderItemCollectionFacade> = {
	create: () => ({ slots: {} }),
	bindings: [],
}
