import {
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
	TCollectionExtension,
	TVirtualCollectionExtension,
	TreeCollectionDescriptor,
	TreeDescriptor,
} from '@soxa-ui/setup'
import type { TTree, TTreeCollectionFacadeEngine, TTreeCollectionFacade } from '@soxa-ui/core'
import {
	AngularElevatorFactory,
	createAngularAdapterContext,
	joinBindings,
	useAdapter,
	useCollectionAdapter,
	type TBinding,
} from '../../adapter'

export function setupTree(
	ctrl: TTree | undefined,
	props: object,
	engine: TTreeCollectionFacadeEngine | undefined,
	options?: ICollectionAdapterSetupOptions<TTreeCollectionFacade>,
): TBinding<TTree, TTreeCollectionFacade> {
	const adapter = createAngularAdapterContext(TreeDescriptor(), { ctrl, props })
	const owner = useAdapter(adapter)
	const collectionAdapter = createAngularAdapterContext(
		TreeCollectionDescriptor(),
		{ props, options: { owner: adapter.instance, engine } },
		{ bundle: adapter.bundle },
	)
		.use(TCollectionExtension, { elevator: AngularElevatorFactory })
		.use(TVirtualCollectionExtension, { elevator: AngularElevatorFactory })

	installCollectionAdapterExtensions(collectionAdapter, AngularElevatorFactory, options)

	return joinBindings(owner, useCollectionAdapter(collectionAdapter))
}
