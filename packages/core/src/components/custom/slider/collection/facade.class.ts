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
	TSliderProjection,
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
	private readonly _slider?: ISlider
	private _preview?: TSliderProjection
	private _bound = false

	constructor(
		props: TCollectionFacadeProps<ISliderItem> = {},
		options: TCollectionFacadeOptions<TSliderCollectionEngine, ISlider> = {},
	) {
		super(
			{},
			{ engine: completeEngine(options.engine, sliderExtensions()), owner: options.owner },
		)

		this._slider = options.owner
		this.applyProps(props)
	}

	/** A draft can be discarded. Only attach may replace a controller's live projection. */
	override bindOwner(): void {
		this._bound = true
		this._preview = undefined
		super.bindOwner()
	}

	/** One read-only snapshot for an uncommitted render and its item facades. */
	preview() {
		if (this._bound || !this._slider) return

		this._preview = this.extensions.slider.project(this._slider)

		if (!this._preview.items.length && !this._slider.hasRanges) return

		return this._slider.previewRanges?.(this._preview)
	}

	previewStyle(item: ISliderItem): TSliderStyle | undefined {
		return this._preview?.styles.get(item.uid)
	}
}

/** Exposes the item's fill position to its view on the shared track. */
export class TSliderItemCollectionFacade extends TOrderItemFacade<
	ISliderItem,
	TSliderCollectionExtensions,
	TOrderItemFacadeEvents & TSliderExtensionEvents
> {
	private _facade?: TSliderCollectionFacade

	override setContext(
		context: TItemContext<ISliderItem, TSliderCollectionExtensions>,
		facade?: object,
	): void {
		this._facade = facade instanceof TSliderCollectionFacade ? facade : undefined

		super.setContext(context)
		this.events.relayAll(context.adapters.slider.events)
	}

	override clearContext(): void {
		this._facade = undefined
		super.clearContext()
	}

	get slider_rangeStyle(): TSliderStyle {
		const context = this._context
		if (!context) return {}

		return this._facade?.previewStyle(context.owner) ?? context.adapters.slider.style
	}
}
