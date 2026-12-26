/**
 * TCollectionMembers — the contexts of a collection's members mounted now:
 * its items and the parts bound to them (a panel of Tabs). The collection
 * detaches them with itself.
 *
 * A framework that removes a subtree in one pass (Svelte, Solid, Angular)
 * destroys the members one by one: the first to go leaves the collection, and
 * the others — still mounted — hear their order and the activation move. Two
 * passes (Vue, React) end every subscription before anything is destroyed.
 * The owner's `detach` is the first moment of its teardown in every adapter,
 * before its children go, so the collection reports it to its members as
 * their own (`IAdapterContext.detach`), and what follows is up to the
 * adapter: the consumer hears nothing from then on.
 */

import type { IDetachable } from './types'

export class TCollectionMembers {
	private readonly _contexts = new Set<IDetachable>()
	private _detached = false
	private _accepted = false
	private _links?: WeakMap<object, Readonly<Record<string, unknown>>>

	/** Sibling panels can read the item's first link without writing into a shared model. */
	prepare(item: object, aria: Readonly<Record<string, unknown>>): void {
		if (this._accepted) return

		this._links ??= new WeakMap()
		this._links.set(item, aria)
	}

	aria(item: object): Readonly<Record<string, unknown>> | undefined {
		return this._links?.get(item)
	}

	/** After the owner commits, the bound plugins supply live links. */
	accept(): void {
		this._accepted = true
		this._links = undefined
	}

	/** Removal is immediate. The remaining members can receive new inputs in the same render. */
	readonly afterUpdate = (effect: () => void): void => {
		if (this._detached) return

		queueMicrotask(() => {
			if (!this._detached) effect()
		})
	}

	/** A member joined the collection: its contexts. */
	add(...contexts: readonly IDetachable[]): void {
		for (const context of contexts) this._contexts.add(context)
	}

	/** A member's mount ended. */
	delete(...contexts: readonly IDetachable[]): void {
		for (const context of contexts) this._contexts.delete(context)
	}

	/** The collection began coming down: its members did too. */
	detach(): void {
		this._detached = true
		for (const context of this._contexts) context.detach()
	}
}
