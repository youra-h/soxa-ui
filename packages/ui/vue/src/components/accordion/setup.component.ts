import type { TAccordionCollectionFacade } from '@soxa-ui/core'
import {
	TCollectionExtension,
	TDragAndDropCollectionExtension,
	AccordionDescriptor,
	AccordionCollectionDescriptor,
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
} from '@soxa-ui/setup'
import {
	useAdapter,
	joinBindings,
	useExpose,
	useCollectionAdapter,
	VueElevatorFactory,
	createVueAdapterContext,
	type SetupContext,
} from '../../adapter'
import BaseAccordion, { type AccordionProps } from './base.component'

export function useSetupAccordion(
	props: AccordionProps,
	{ emit }: Pick<SetupContext, 'emit'>,
	options?: ICollectionAdapterSetupOptions<TAccordionCollectionFacade>,
) {
	const adapter = createVueAdapterContext(AccordionDescriptor(), { ctrl: props.ctrl, props })

	const collectionAdapter = createVueAdapterContext(
		AccordionCollectionDescriptor(),
		{
			props,
			// The facade uses the supplied engine or resolves its own in completeEngine.
			options: { owner: adapter.instance, engine: props.engine },
		},
		{ bundle: adapter.bundle },
	)
		.use(TCollectionExtension, { elevator: VueElevatorFactory })
		.use(TDragAndDropCollectionExtension, { elevator: VueElevatorFactory })

	installCollectionAdapterExtensions(collectionAdapter, VueElevatorFactory, options)

	const refsCollection = useCollectionAdapter(collectionAdapter, props, emit)
	const refs = useAdapter(adapter, props, emit)

	return joinBindings(refs, refsCollection)
}

export default {
	name: '_Accordion',
	extends: BaseAccordion,
	expose: useExpose(),
	setup(props: AccordionProps, context: SetupContext) {
		return useSetupAccordion(props, context)
	},
}
