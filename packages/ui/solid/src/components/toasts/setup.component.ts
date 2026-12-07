import type { TToastsCollectionFacade } from '@soxa-ui/core'
import {
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
	TCollectionExtension,
	TToastsApiExtension,
	ToastsCollectionDescriptor,
	ToastsDescriptor,
} from '@soxa-ui/setup'
import {
	createSolidAdapterContext,
	useAdapter,
	joinBindings,
	useCollectionAdapter,
	useElevator,
} from '../../adapter'
import type { ToastsProps } from './base.component'

export function setupToasts(
	props: ToastsProps,
	options?: ICollectionAdapterSetupOptions<TToastsCollectionFacade>,
) {
	const { elevator, layer } = useElevator()
	const adapter = createSolidAdapterContext(ToastsDescriptor(), { ctrl: props.ctrl, props })

	const collectionAdapter = createSolidAdapterContext(
		ToastsCollectionDescriptor(),
		{
			props,
			options: { owner: adapter.instance, engine: props.engine },
		},
		{ bundle: adapter.bundle },
	)
		.use(TCollectionExtension, { elevator })
		.use(TToastsApiExtension, { elevator })

	installCollectionAdapterExtensions(collectionAdapter, elevator, options)

	const collectionBinding = useCollectionAdapter(collectionAdapter, props)
	const owner = useAdapter(adapter, props)

	return { ...joinBindings(owner, collectionBinding), layer }
}
