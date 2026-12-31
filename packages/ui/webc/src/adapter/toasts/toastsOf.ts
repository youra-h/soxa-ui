import type { IToastsApi, IToastsItem } from '@soxa-ui/core'
import { TOASTS_ELEVATOR } from '@soxa-ui/setup'
import { createWebcElevator } from '../elevator/factory'

/** Своё содержимое тоста: функция получает тост и отдаёт узел. Ядро держит его как `unknown`. */
export type TToastRender = (toast: IToastsItem) => Node

/** Проверкой, а не приведением; что функция отдаёт узел — контракт API. */
export function isToastRender(value: unknown): value is TToastRender {
	return typeof value === 'function'
}

/**
 * Returns the toast API for the nearest `<so-toasts>` above the given node.
 * The node supplies the context that framework adapters get from `useToasts()`.
 * For a node in a teleported panel, lookup follows the panel's anchor.
 * Throws if the manager is missing so a call to `show` cannot silently fail.
 */
export function toastsOf(node: Element): IToastsApi<TToastRender> {
	const api = createWebcElevator(node)(TOASTS_ELEVATOR).up()

	if (!api) {
		throw new Error(
			'toastsOf(): No ancestor <so-toasts> found. Wrap the app in <so-toasts>…</so-toasts> and pass a descendant to toastsOf().',
		)
	}

	return api
}
