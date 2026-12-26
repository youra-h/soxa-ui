import { TBatchCollectionFacade, TOrderItemFacade } from '../../../base/collection'
import type {
	TCollectionFacadeOptions,
	TCollectionFacadeProps,
	TItemContext,
	TOrderItemFacadeEvents,
	TCreateEngineOptions,
} from '../../../base/collection'
import {
	baseExtensions,
	completeEngine,
	createComponentEngine,
} from '../../../base/collection/create/internal'
import type { ISlider, TSliderStyle } from '../types'
import type { ISliderItem } from '../item/types'
import { TSliderItem } from '../item/item.class'
import { TSliderExtension } from './slider.extension'
import type {
	TSliderCollection,
	TSliderCollectionExtensions,
	TSliderCollectionEngine,
	TSliderExtensionEvents,
} from './types'

function sliderExtensions() {
	return { ...baseExtensions<ISliderItem>(TSliderItem), slider: () => new TSliderExtension() }
}

/** Builds a reusable interval collection. An adapter can attach the owner later. */
export function createEngineSlider(
	options: TCreateEngineOptions<ISliderItem> & { owner?: ISlider } = {},
): TSliderCollection {
	return createComponentEngine(sliderExtensions(), options)
}

/** Joins data items and declarative children using the shared batch lifecycle. */
export class TSliderCollectionFacade extends TBatchCollectionFacade<
	ISliderItem,
	TSliderCollectionExtensions
> {
	constructor(
		props: TCollectionFacadeProps<ISliderItem> = {},
		options: TCollectionFacadeOptions<TSliderCollectionEngine, ISlider> = {},
	) {
		super(
			{},
			{ engine: completeEngine(options.engine, sliderExtensions()), owner: options.owner },
		)

		if (!options.engine) this.bindOwner()
		this.applyProps(props)
	}
}

/** Exposes the item's fill position to its view on the shared track. */
export class TSliderItemCollectionFacade extends TOrderItemFacade<
	ISliderItem,
	TSliderCollectionExtensions,
	TOrderItemFacadeEvents & TSliderExtensionEvents
> {
	override setContext(context: TItemContext<ISliderItem, TSliderCollectionExtensions>): void {
		super.setContext(context)
		this.events.relayAll(context.adapters.slider.events)
	}

	get slider_rangeStyle(): TSliderStyle {
		return this._context?.adapters.slider.style ?? {}
	}
}
