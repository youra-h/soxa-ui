/**
 * Share a pending collection view between field wiring and the first adapter snapshot.
 */
import type { IPluginBundle } from '@soxa-ui/plugins'
import type { TInstanceContext } from '../../../protected/adapter/context'
import type { TCollectionStatePort } from './aria-state.types'

type TPreview = { preview?(): object | undefined }

// A bundle identifies one mount even when its model and engine are shared by concurrent renders.
const previews = new WeakMap<
	IPluginBundle,
	{ facade: TPreview; snapshot?: ReturnType<TCollectionStatePort['getSnapshot']> }
>()

export function hasPreview(bundle: IPluginBundle | null | undefined): boolean {
	return Boolean(bundle && previews.has(bundle))
}

export function registerPreview(context: TInstanceContext<TPreview>): void {
	const { bundle, instance } = context
	if (!bundle || !instance.preview) return

	previews.set(bundle, { facade: instance })
	const release = () => previews.delete(bundle)

	context.events.on('attach', release)
	context.events.on('destroy', release)
}

export function previewLabelable(bundle: IPluginBundle | null | undefined): boolean | undefined {
	const view = bundle && previews.get(bundle)?.facade.preview?.()
	if (!view || !('labelable' in view) || typeof view.labelable !== 'boolean') return

	return view.labelable
}

/** Read one stable first snapshot, then let the exchange supply all accepted updates. */
export function previewState(
	context: Pick<TInstanceContext<object>, 'bundle' | 'instance'>,
	state: TCollectionStatePort,
): TCollectionStatePort {
	const bundle = context.bundle
	const pending = bundle && previews.get(bundle)
	if (!bundle || !pending || bundle.getInstance() !== context.instance) return state

	const view = pending.facade.preview?.()
	if (!view) return state

	// Delete the snapshot with the mount so a long-lived React subscription cannot retain old items.
	pending.snapshot = Object.freeze({ ...state.getSnapshot(), ...view })
	return {
		getSnapshot: () => previews.get(bundle)?.snapshot ?? state.getSnapshot(),
		subscribe: (listener) => state.subscribe(listener),
	}
}
