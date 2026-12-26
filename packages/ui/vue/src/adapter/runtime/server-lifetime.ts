import { toRaw, watchSyncEffect } from 'vue'
import { TCollectionComponent } from '@soxa-ui/core'
import type { IAdapterContext } from '@soxa-ui/setup'

const renders = new WeakMap<object, IAdapterContext[]>()

// Overlapping renders can finish in either order. Only the first sees the caller's owner.
const borrowed = new WeakMap<object, { owner: unknown; count: number }>()

/** Keep an external engine's original owner until the last Vue server mount releases it. */
function preserveOwner(adapter: IAdapterContext, props: object): void {
	if (!(adapter.instance instanceof TCollectionComponent) || !('engine' in props)) return

	const { engine } = adapter.instance

	if (toRaw(props.engine) !== engine) return

	const binding = borrowed.get(engine) ?? { owner: engine.options.get('owner'), count: 0 }
	binding.count++
	borrowed.set(engine, binding)

	// An explicit clear during the render must survive the facade's release.
	adapter.events.on('detach', () => {
		if (engine.options.get('owner') === undefined) binding.owner = undefined
	})

	// The facade releases its own binding first. A live mount or a replacement wins.
	adapter.events.on('destroy', () => {
		binding.count--
		if (binding.count > 0) return

		borrowed.delete(engine)

		if (binding.owner && engine.options.get('owner') === undefined) {
			engine.options.set({ owner: binding.owner })
		}
	})
}

/** Stop all listeners before the first declaration leaves its collection. */
function finishRender(server: object): void {
	const contexts = renders.get(server)

	if (!contexts) return

	renders.delete(server)

	for (const context of contexts) context.detach()
	for (const context of contexts.reverse()) context.destroy()
}

/**
 * Vue stops synchronous watchers after resolving async descendants and teleports.
 * A single watcher without reactive reads owns cleanup for the whole render.
 */
export function useServerLifetime(server: object, adapter: IAdapterContext, props: object): void {
	preserveOwner(adapter, props)

	const contexts = renders.get(server)

	if (contexts) {
		contexts.push(adapter)
		return
	}

	renders.set(server, [adapter])
	watchSyncEffect((onCleanup) => onCleanup(() => finishRender(server)))
}
