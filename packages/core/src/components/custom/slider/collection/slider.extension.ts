import {
	TBaseItemExtension,
	TBaseOwnerItemExtension,
	plainOf,
	batchOf,
} from '../../../base/collection'
import type { IExtensionContext, TBaseItemEventsExtension } from '../../../base/collection'
import type { ISlider, TSliderStyle } from '../types'
import type { ISliderItem } from '../item/types'
import { TSliderItem } from '../item/item.class'
import type { TSliderExtensionEvents } from './types'

class TSliderItemExtension extends TBaseItemExtension<
	ISliderItem,
	TSliderExtension,
	TBaseItemEventsExtension & TSliderExtensionEvents
> {
	constructor(item: ISliderItem, parent: TSliderExtension) {
		super(item, parent)
		this.events.relayAll(parent.events)
	}

	get style(): TSliderStyle {
		return this._parent.styleFor(this._item)
	}
}

/** Projects the visible batch onto the track and keeps data items live without a mounted view. */
export class TSliderExtension extends TBaseOwnerItemExtension<
	ISliderItem,
	TSliderItemExtension,
	TSliderExtensionEvents,
	{ owner: ISlider }
> {
	readonly name = 'slider'

	constructor() {
		super(TSliderItemExtension)
	}

	override install(ctx: IExtensionContext<ISliderItem, { owner: ISlider }>): void {
		super.install(ctx)

		const plain = plainOf(ctx)
		const batch = batchOf(ctx)
		const refresh = () => this._refresh()
		const signals = [
			'change:value',
			'change:disabled',
			'change:present',
			'change:name',
		] as const
		const observe = (item: ISliderItem) => {
			for (const signal of signals) item.events.on(signal, refresh)
		}

		batch?.items.forEach(observe)
		plain?.events.on('item:added', ({ item }) => {
			if (!(item instanceof TSliderItem)) return

			observe(item)
			this._inheritStyle(item)
		})
		plain?.events.on('item:removed', ({ item }) => {
			for (const signal of signals) item.events.off(signal, refresh)
		})
		plain?.events.on('item:updated', ({ item }) => this._inheritStyle(item))
		batch?.events.on('change:shown', refresh)

		let previous: ISlider | undefined

		ctx.options.watch('owner', (owner, scope) => {
			if (previous && previous !== owner) previous.syncRanges?.([])
			previous = owner

			if (owner) {
				const inheritStyle = () => batch?.items.forEach((item) => this._inheritStyle(item))

				inheritStyle()
				scope.on(owner.events, 'change:size', inheritStyle)
				scope.on(owner.events, 'change:variant', inheritStyle)
				scope.on(owner.events, 'change:inverted', refresh)
				scope.on(owner.events, 'change:min', refresh)
				scope.on(owner.events, 'change:max', refresh)
				scope.on(owner.events, 'change:step', refresh)
			}

			refresh()
		})
	}

	styleFor(item: ISliderItem): TSliderStyle {
		return this._ctx.options.get('owner')?.styleForRange?.(item) ?? {}
	}

	private _inheritStyle(item: ISliderItem): void {
		const owner = this._ctx.options.get('owner')

		if (!owner) return

		item.size = owner.size
		item.variant = owner.variant
	}

	private _refresh(): void {
		const owner = this._ctx.options.get('owner')
		const shown = batchOf(this._ctx)?.shown ?? []

		owner?.syncRanges?.(shown.filter((item) => item.present))
		this.events.emit('change:ranges')
	}
}
