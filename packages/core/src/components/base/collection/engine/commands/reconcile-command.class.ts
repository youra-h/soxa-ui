import { TInsertCommand } from './insert-command.class'
import { TMoveCommand } from './move-command.class'
import { TRemoveCommand } from './remove-command.class'
import type { ICommand, ICommandContext } from './types'
import type { TCollectionEngineItemSource } from '../types'

/**
 * Apply one change of membership with the usual cancellable item commands.
 * Read storage directly so each move sees the preceding move without copying the list.
 */
export class TReconcileCommand<T extends object> implements ICommand<T> {
	private readonly _commands: ICommand<T>[] = []
	readonly removed: T[] = []
	added = false

	constructor(
		private readonly _items: readonly TCollectionEngineItemSource<T>[],
		private readonly _retained: ReadonlyMap<TCollectionEngineItemSource<T>, T>,
		private readonly _stored: readonly T[],
	) {}

	get changed(): boolean {
		return this._commands.length > 0
	}

	apply(ctx: ICommandContext<T>): void {
		const { storage } = ctx

		for (const item of this._stored) {
			if (this._retained.has(item)) continue

			if (this._run(ctx, new TRemoveCommand(item))) this.removed.push(item)
		}

		// Respect a veto or a redirected move. Moving neighbours could undo the decision.
		if (storage.items.length !== this._retained.size) return

		let index = 0

		for (const source of this._items) {
			const item = this._retained.get(source)

			if (!item) {
				if (!this._run(ctx, new TInsertCommand<T>(source, index))) continue

				this.added = true
			} else if (storage.items[index] !== item) {
				this._run(ctx, new TMoveCommand(item, index))
				if (storage.items[index] !== item) return
			}

			index++
		}
	}

	emitEvents(ctx: ICommandContext<T>): void {
		for (const command of this._commands) command.emitEvents(ctx)
	}

	private _run(ctx: ICommandContext<T>, command: ICommand<T>): boolean {
		command.apply(ctx)
		if (!command.changed) return false

		this._commands.push(command)
		return true
	}
}
