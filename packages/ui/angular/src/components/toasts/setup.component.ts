import {
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
	TCollectionExtension,
	TToastsApiExtension,
	ToastsCollectionDescriptor,
	ToastsDescriptor,
} from '@soxa-ui/setup'
import type { IToasts, IToastsProps, TToastsCollectionFacade } from '@soxa-ui/core'
import {
	AngularElevatorFactory,
	createAngularAdapterContext,
	joinBindings,
	useAdapter,
	useCollectionAdapter,
} from '../../adapter'
import type { TBinding } from '../../adapter'

/** Toasts: лифт опускает в слой менеджера движок (тостам региона) и API тостов (`useToasts()`). */
export function setupToasts(
	ctrl: IToasts | undefined,
	props: object,
	engine: IToastsProps['engine'],
	options?: ICollectionAdapterSetupOptions<TToastsCollectionFacade>,
): TBinding<IToasts, TToastsCollectionFacade> {
	const adapter = createAngularAdapterContext(ToastsDescriptor(), { ctrl, props })
	const owner = useAdapter(adapter)

	const collectionAdapter = createAngularAdapterContext(
		ToastsCollectionDescriptor(),
		{ props, options: { owner: adapter.instance, engine } },
		{ bundle: adapter.bundle },
	)
		.use(TCollectionExtension, { elevator: AngularElevatorFactory })
		.use(TToastsApiExtension, { elevator: AngularElevatorFactory })

	installCollectionAdapterExtensions(collectionAdapter, AngularElevatorFactory, options)

	return joinBindings(owner, useCollectionAdapter(collectionAdapter))
}
