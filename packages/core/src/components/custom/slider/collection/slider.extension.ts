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
import type { TSliderExtensionEvents, TSliderProjection } from './types'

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
	private _projection?: TSliderProjection

	constructor() {
		super(TSliderItemExtension)
	}

	override install(ctx: IExtensionContext<ISliderItem, { owner: ISlider }>): void {
		super.install(ctx)

		const plain = plainOf(ctx)
		const batch = batchOf(ctx)
		const refresh = () => this._refresh()

		ctx.options.watch('owner', (owner, scope) => {
			if (!owner) return

			const signals = [
				'change:value',
				'change:disabled',
				'change:present',
				'change:name',
			] as const
			const observe = (item: ISliderItem) => {
				for (const signal of signals) item.events.on(signal, refresh)
			}
			const release = (item: ISliderItem) => {
				for (const signal of signals) item.events.off(signal, refresh)
			}

			// Data items can outlive both their view and a privately created engine.
			batch?.items.forEach(observe)
			scope.add(() => {
				batch?.items.forEach(release)

				const previous = this._projection
				this._projection = undefined

				if (previous) owner.setProjection?.(undefined, previous)
			})

			if (plain) {
				scope.on(plain.events, 'item:added', ({ item }) => {
					if (!(item instanceof TSliderItem)) return

					observe(item)
					this._inheritStyle(item)
				})
				scope.on(plain.events, 'item:removed', ({ item }) => release(item))
				scope.on(plain.events, 'item:updated', ({ item }) => this._inheritStyle(item))
			}

			if (batch) scope.on(batch.events, 'change:shown', refresh)

			const inheritStyle = () => batch?.items.forEach((item) => this._inheritStyle(item))

			inheritStyle()
			scope.on(owner.events, 'change:size', inheritStyle)
			scope.on(owner.events, 'change:variant', inheritStyle)
			scope.on(owner.events, 'change:inverted', refresh)
			scope.on(owner.events, 'change:min', refresh)
			scope.on(owner.events, 'change:max', refresh)
			scope.on(owner.events, 'change:step', refresh)

			refresh()
		})
	}

	/** Project in collection order and index fill styles by stable item identity. */
	project(owner: ISlider, shown = batchOf(this._ctx)?.shown ?? []): TSliderProjection {
		const items: ISliderItem[] = []
		const values: number[] = []
		const styles = new Map<number, TSliderStyle>()

		for (const item of shown) {
			if (!item.present) continue

			const range = owner.projectInterval?.(item, values.at(-1))
			if (!range) continue

			items.push(item)
			values.push(range.start, range.end)
			styles.set(item.uid, range.style)
		}

		return { items, values, styles }
	}

	styleFor(item: ISliderItem): TSliderStyle {
		return this._projection?.styles.get(item.uid) ?? {}
	}

	private _inheritStyle(item: ISliderItem): void {
		const owner = this._ctx.options.get('owner')
		if (!owner) return

		item.size = owner.size
		item.variant = owner.variant
	}

	private _refresh(): void {
		const owner = this._ctx.options.get('owner')
		if (!owner) return

		const previous = this._projection
		this._projection = this.project(owner)
		owner.setProjection?.(this._projection, previous)
		this.events.emit('change:ranges')
	}
}
