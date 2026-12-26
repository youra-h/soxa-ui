import { TElementPlugin, TPluginMount } from '@soxa-ui/plugins'
import type { IAdapterContext, TEventSink } from '@soxa-ui/setup'

type TConsumer = { send?: TEventSink; listening: boolean }
const active = new WeakMap<object, TConsumer>()

/**
 * A replacement can commit after React removed the previous layout listener.
 * Retain its last committed callback only through that commit. An overlapping
 * listener still receives the event directly from its own exchange.
 */
class TControllerMount extends TPluginMount {
	private _previous?: TConsumer

	constructor(private readonly _ctrl: { getProps(): object }) {
		super()

		this._previous = active.get(_ctrl)
		this.patch('props', { ..._ctrl.getProps() })
	}

	listen(send: TEventSink): () => void {
		const consumer: TConsumer = { send, listening: true }

		active.set(this._ctrl, consumer)

		return () => {
			if (!consumer.listening) return

			consumer.listening = false

			if (active.get(this._ctrl) === consumer) active.delete(this._ctrl)

			// A later commit must never contact an unmounted consumer.
			queueMicrotask(() => {
				consumer.send = undefined
			})
		}
	}

	deliver(name: string, args: readonly unknown[], request: boolean): void {
		if (!this._previous?.send || this._previous.listening) return

		const { send } = this._previous

		if (request) send(name, args)
		else queueMicrotask(() => send(name, args))
	}

	override accept(): void {
		this._previous = undefined
		super.accept()
	}
}

/** A facade shares its owner's plugins but has no controller inputs of its own. */
export function controllerMount(context: IAdapterContext) {
	const mount = context.bundle?.get(TElementPlugin)?.pluginMount

	return mount instanceof TControllerMount && context.bundle?.getInstance() === context.instance
		? mount
		: undefined
}

/**
 * Start a private attempt for a controller whose descriptor can project its
 * model inputs and whose plugins defer writes. An initial collection declaration
 * may replace the gate while resolving the original model and its links.
 */
export function controllerOptions<T extends { getProps(): object }>(props: { ctrl?: T }) {
	const ctrl = props.ctrl

	return ctrl ? { ctrl, props, pluginMount: new TControllerMount(ctrl) } : { props }
}
