import type { TPaginationCollectionFacade } from '@soxa-ui/core'
import {
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
	TCollectionExtension,
	PaginationDescriptor,
	PaginationCollectionDescriptor,
} from '@soxa-ui/setup'
import {
	useAdapter,
	extendBinding,
	joinBindings,
	useExpose,
	useCollectionAdapter,
	roleIcon,
	VueElevatorFactory,
	createVueAdapterContext,
	type SetupContext,
} from '../../adapter'
import BasePagination, { type PaginationProps } from './base.component'

/**
 * Bind Pagination and its page-window facade to one plugin bundle.
 * The pagination extension fills a supplied engine with page items keyed by page.
 */
export function useSetupPagination(
	props: PaginationProps,
	{ emit }: Pick<SetupContext, 'emit'>,
	options?: ICollectionAdapterSetupOptions<TPaginationCollectionFacade>,
) {
	const adapter = createVueAdapterContext(PaginationDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	const collectionAdapter = createVueAdapterContext(
		PaginationCollectionDescriptor(),
		{
			props,
			// completeEngine fills in missing extensions on a supplied engine or creates an engine.
			options: { owner: adapter.instance, engine: props.engine },
		},
		{ bundle: adapter.bundle },
	).use(TCollectionExtension, { elevator: VueElevatorFactory })

	installCollectionAdapterExtensions(collectionAdapter, VueElevatorFactory, options)

	const refsCollection = useCollectionAdapter(collectionAdapter, props, emit)
	const refs = useAdapter(adapter, props, emit)

	return extendBinding(joinBindings(refs, refsCollection), {
		/** The theme mirrors the shared arrow icon toward the start of the row. */
		arrowIconTag: roleIcon('arrowRight'),
	})
}

export default {
	name: '_Pagination',
	extends: BasePagination,
	expose: useExpose(),
	setup(props: PaginationProps, context: SetupContext) {
		return useSetupPagination(props, context)
	},
}
