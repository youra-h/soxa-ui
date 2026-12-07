import type { TTabsCollectionFacade } from '@soxa-ui/core'
import {
	TCollectionExtension,
	TDragAndDropCollectionExtension,
	TabsDescriptor,
	TabsCollectionDescriptor,
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
} from '@soxa-ui/setup'
import {
	useAdapter,
	extendBinding,
	joinBindings,
	useExpose,
	useCollectionAdapter,
	useSplitAttrs,
	VueElevatorFactory,
	createVueAdapterContext,
	type SetupContext,
} from '../../adapter'
import BaseTabs, { type TabsProps } from './base.component'

export function useSetupTabs(
	props: TabsProps,
	{ emit }: Pick<SetupContext, 'emit'>,
	options?: ICollectionAdapterSetupOptions<TTabsCollectionFacade>,
) {
	const adapter = createVueAdapterContext(TabsDescriptor(), { ctrl: props.ctrl, props })

	const collectionAdapter = createVueAdapterContext(
		TabsCollectionDescriptor(),
		{
			props,
			// completeEngine fills in missing extensions on a supplied engine or creates an engine.
			options: { owner: adapter.instance, engine: props.engine },
		},
		{ bundle: adapter.bundle },
	)
		.use(TCollectionExtension, { elevator: VueElevatorFactory })
		.use(TDragAndDropCollectionExtension, { elevator: VueElevatorFactory })

	installCollectionAdapterExtensions(collectionAdapter, VueElevatorFactory, options)

	const refsCollection = useCollectionAdapter(collectionAdapter, props, emit)
	const refs = useAdapter(adapter, props, emit)

	return extendBinding(joinBindings(refs, refsCollection), useSplitAttrs())
}

export default {
	name: '_Tabs',
	inheritAttrs: false,
	extends: BaseTabs,
	expose: useExpose(),
	setup(props: TabsProps, context: SetupContext) {
		return useSetupTabs(props, context)
	},
}
