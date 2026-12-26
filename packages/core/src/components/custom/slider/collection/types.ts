import type {
	IBatchCollectionProps,
	ICollectionProps,
	TBatchExtension,
	TCollectionEngine,
	TFactoryExtension,
	TMetaExtension,
	TOrderExtension,
	TPlainExtension,
	TUniqueExtension,
} from '../../../base/collection'
import type { ISlider, TSliderStyle } from '../types'
import type { ISliderItem, ISliderItemProps } from '../item/types'
import type { TSliderExtension } from './slider.extension'

export type TSliderCollectionExtensions = {
	factory: TFactoryExtension<ISliderItem>
	unique: TUniqueExtension<ISliderItem>
	meta: TMetaExtension<ISliderItem>
	order: TOrderExtension<ISliderItem>
	plain: TPlainExtension<ISliderItem>
	batch: TBatchExtension<ISliderItem>
	slider: TSliderExtension
}

export type TSliderCollection = TCollectionEngine<
	ISliderItem,
	TSliderCollectionExtensions,
	{ owner: ISlider }
>
export type TSliderCollectionEngine = TCollectionEngine<any, any>

export interface ISliderCollectionProps
	extends
		ICollectionProps<TSliderCollectionEngine>,
		IBatchCollectionProps<ISliderItemProps, ISliderItem> {}

export type TSliderExtensionEvents = {
	'change:ranges': () => void
}

/** One immutable projection of the visible batch, shared by the owner and its item facades. */
export type TSliderProjection = {
	readonly items: readonly ISliderItem[]
	readonly values: readonly number[]
	readonly styles: ReadonlyMap<number, TSliderStyle>
}
