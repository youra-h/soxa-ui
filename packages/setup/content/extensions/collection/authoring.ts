/**
 * Pairs author extension constructors with options and installs them on a collection context.
 */
import type { IAdapterExtensionCtor, TInstanceContext } from '../../../protected/adapter/context'
import type { TElevatorFactory } from '../../../protected/adapter/elevator'
import type {
	ICollectionAdapterSetupOptions,
	ICollectionExtensionOptions,
	TCollectionAdapterExtension,
	TCollectionOwner,
} from './types'

/** Pair a constructor with its author options. The adapter supplies the elevator at install time. */
export function collectionAdapterExtension<TInstance extends TCollectionOwner>(
	Extension: IAdapterExtensionCtor<unknown, ICollectionExtensionOptions, TInstance>,
): TCollectionAdapterExtension<TInstance>
export function collectionAdapterExtension<
	TInstance extends TCollectionOwner,
	TOptions extends object,
>(
	Extension: IAdapterExtensionCtor<unknown, TOptions & ICollectionExtensionOptions, TInstance>,
	options: NoInfer<TOptions>,
): TCollectionAdapterExtension<TInstance>
export function collectionAdapterExtension<TInstance extends TCollectionOwner>(
	Extension: IAdapterExtensionCtor<
		unknown,
		Record<string, unknown> & ICollectionExtensionOptions,
		TInstance
	>,
	options?: Record<string, unknown>,
): TCollectionAdapterExtension<TInstance> {
	return (context, elevator) => {
		context.use(Extension, { ...options, elevator })
	}
}

/** Install author extensions in declaration order before binding the facade. */
export function installCollectionAdapterExtensions<TInstance extends TCollectionOwner>(
	context: TInstanceContext<TInstance>,
	elevator: TElevatorFactory,
	options?: ICollectionAdapterSetupOptions<NoInfer<TInstance>>,
): void {
	for (const install of options?.extensions ?? []) install(context, elevator)
}
