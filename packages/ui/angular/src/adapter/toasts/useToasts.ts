import type { IToastsApi } from '@soxa-ui/core'
import { TOASTS_ELEVATOR } from '@soxa-ui/setup'
import { TAngularElevator } from '../elevator/elevator.class'
import type { TToastRender } from './render'

/**
 * Returns the toast API for the nearest ancestor `<div so-toasts>`.
 * Call this in a field initializer or constructor of a component inside the manager.
 * Each `show` reads the API from the layer captured here and throws if no manager is available.
 *
 * ```ts
 * private readonly toasts = useToasts()
 * ```
 */
export function useToasts(): IToastsApi<TToastRender> {
	const api = new TAngularElevator<IToastsApi>(TOASTS_ELEVATOR.name).upLater()

	return {
		show: (input) => {
			const toasts = api()

			if (!toasts) {
				throw new Error(
					'useToasts(): No ancestor <div so-toasts> found. Wrap the app in <div so-toasts><router-outlet /></div> and call useToasts() from a component inside it.',
				)
			}

			return toasts.show(input)
		},
	}
}
