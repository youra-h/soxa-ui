/**
 * Resolves one key through the owner's DI layer (`provideElevator()`), like
 * Vue's `provide` and `inject`. The base supplies the injection context during setup.
 * See AGENTS.md (Angular), «Лифт — слой DI на владельца».
 *
 * - `down` writes to the local layer and throws if it is missing to avoid leaking values to siblings.
 * - `up` reads from the parent layer.
 * - `upLater` captures the parent layer now and reads the value on demand.
 *   Children of `<div so-toasts>` are created before the manager provides its API.
 */

import { inject } from '@angular/core'
import { TElevator } from '@soxa-ui/setup'
import { ELEVATOR_LAYER } from './layer'

export class TAngularElevator<T = unknown> extends TElevator<T> {
	down(value: T): void {
		const layer = inject(ELEVATOR_LAYER, { self: true, optional: true })

		if (!layer) {
			throw new Error(
				`Elevator "${this._key.description}": The component has no local layer. Add providers: [provideElevator()] to the owning component.`,
			)
		}

		layer.write(this._key, value)
	}

	up(): T | undefined {
		return this.upLater()()
	}

	upLater(): () => T | undefined {
		const layer = inject(ELEVATOR_LAYER, { skipSelf: true, optional: true })
		const key = this._key

		// Тип значения задаёт ключ лифта: под ним кладут только `T`
		return () => layer?.read(key) as T | undefined
	}
}
