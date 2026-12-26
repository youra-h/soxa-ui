import { TClasses } from '../../../../common'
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
import TSlider from '../slider.class'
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
	private _draft?: TSlider
	private _preview?: TSliderProjection
	private _bound = false
	private _pending?: {
		shown: readonly ISliderItem[]
		members: ReadonlySet<object>
		sources: NonNullable<TCollectionFacadeProps<ISliderItem, ISliderItem>['items']>
	}
	private _trackBy?: TCollectionFacadeProps<ISliderItem>['trackBy']

	constructor(
		props: TCollectionFacadeProps<ISliderItem, ISliderItem> = {},
		options: TCollectionFacadeOptions<TSliderCollectionEngine, ISlider> & {
			deferredInputs?: object
		} = {},
	) {
		super(
			{},
			{ engine: completeEngine(options.engine, sliderExtensions()), owner: options.owner },
		)

		this._slider = options.owner

		// Only explicit model overrides need a private scale. The full input port writes them on commit.
		if (this._slider && options.deferredInputs) {
			const { deferredInputs } = options
			const defaults = this._slider.getProps()
			const overrides = Object.keys(defaults).filter(
				(key) => Reflect.get(deferredInputs, key) !== undefined,
			)

			if (overrides.length) {
				const inputs = Object.fromEntries(
					overrides.map((key) => [key, Reflect.get(deferredInputs, key)]),
				)
				this._draft = new TSlider({ ...defaults, ...inputs })
			}
		}

		if (!options.engine) {
			this.applyProps(props)
			return
		}

		// A pending render may read an external engine, but only the accepted mount writes it.
		this._trackBy = props.trackBy

		if (props.items) {
			const shown = props.items.map((source) =>
				source instanceof TSliderItem ? source : this.extensions.factory.create(source),
			)

			this._pending = { shown, members: new Set(shown), sources: props.items }
		}
	}

	override get shown(): readonly ISliderItem[] {
		return this._pending?.shown ?? super.shown
	}

	/** React accepts children before the owner. Staged data must not register as markup. */
	ownsPendingItem(item: object): boolean {
		return this._pending?.members.has(item) ?? false
	}

	/** A draft can be discarded. Only attach may replace a controller's live projection. */
	override bindOwner(): void {
		this._bound = true
		this._draft = undefined
		this._preview = undefined

		const pending = this._pending
		this._pending = undefined

		if (this._trackBy) this.trackBy = this._trackBy

		// A keyed patch must receive source properties, never a copy of a controller's internals.
		if (pending) {
			this.items =
				this.trackBy || pending.sources.some((source) => '_' in source)
					? pending.sources
					: pending.shown
		}

		super.bindOwner()
	}

	/** One read-only snapshot for an uncommitted render and its item facades. */
	preview() {
		if (this._bound || !this._slider) return

		const owner = this._draft ?? this._slider
		this._preview ??= this.extensions.slider.project(owner, this.shown)

		if (!this._draft && !this._preview.items.length && !this._slider.hasRanges) return

		if (this._draft) {
			// Field resolves the label after the initial shape is known.
			for (const [key, value] of Object.entries(this._slider.aria.toObject())) {
				if (key !== 'aria-orientation') this._draft.aria.add(key, value)
			}

			return {
				...this._draft.previewRanges(this._preview),
				classes: this._draft.classes.toArray(),
				dataset: this._draft.dataset.toObject(),
				disabled: this._draft.disabled,
				name: this._draft.name,
				tag: this._draft.tag,
				tooltipRendered: this._draft.tooltipRendered,
			}
		}

		return owner.previewRanges?.(this._preview)
	}

	previewItem(item: ISliderItem) {
		const owner = this._draft ?? this._slider
		if (!owner || this._bound || (item.size === owner.size && item.variant === owner.variant))
			return

		// Mirror inherited classes without changing a controller another mount may still own.
		const classes = new TClasses(item.classes.base, item.classes.toArray().slice(1))

		if (item.size !== owner.size)
			classes.swap({ prefix: '--size-', oldValue: item.size, newValue: owner.size })

		if (item.variant !== owner.variant)
			classes.swap({ prefix: '--variant-', oldValue: item.variant, newValue: owner.variant })

		return { classes: classes.toArray() }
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

	preview() {
		return this._context ? this._facade?.previewItem(this._context.owner) : undefined
	}

	get slider_rangeStyle(): TSliderStyle {
		const context = this._context
		if (!context) return {}

		return this._facade?.previewStyle(context.owner) ?? context.adapters.slider.style
	}
}
