import type { TToastsCollectionFacade } from '@soxa-ui/core'
import {
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
	TCollectionExtension,
	TToastsApiExtension,
	ToastsDescriptor,
	ToastsCollectionDescriptor,
} from '@soxa-ui/setup'
import {
	exposeRoot,
	joinBindings,
	useAdapter,
	useExpose,
	useCollectionAdapter,
	VueElevatorFactory,
	createVueAdapterContext,
	type SetupContext,
} from '../../adapter'
import BaseToasts, { type ToastsProps } from './base.component'

/** Bind the Toasts region to the queue and make its API available to descendants. */
export function useSetupToasts(
	props: ToastsProps,
	{ emit, expose }: Pick<SetupContext, 'emit' | 'expose'>,
	options?: ICollectionAdapterSetupOptions<TToastsCollectionFacade>,
) {
	const adapter = createVueAdapterContext(ToastsDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	// Descendants receive the queue through the Toasts elevator.
	const collectionAdapter = createVueAdapterContext(
		ToastsCollectionDescriptor(),
		{
			props,
			options: { owner: adapter.instance, engine: props.engine },
		},
		{ bundle: adapter.bundle },
	)
		.use(TCollectionExtension, { elevator: VueElevatorFactory })
		.use(TToastsApiExtension, { elevator: VueElevatorFactory })

	installCollectionAdapterExtensions(collectionAdapter, VueElevatorFactory, options)

	const refsCollection = useCollectionAdapter(collectionAdapter, props, emit)
	const refs = useAdapter(adapter, props, emit)

	// Expose the teleported region as the public root.
	exposeRoot(expose, refs.rootElement)

	return joinBindings(refs, refsCollection)
}

export default {
	name: '_Toasts',
	extends: BaseToasts,
	expose: useExpose(),
	setup(props: ToastsProps, context: SetupContext) {
		return useSetupToasts(props, context)
	},
}
