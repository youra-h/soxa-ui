import type { TListBoxCollectionFacade } from '@soxa-ui/core'
import {
	TCollectionExtension,
	TDragAndDropCollectionExtension,
	TVirtualCollectionExtension,
	ListBoxDescriptor,
	ListBoxCollectionDescriptor,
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
import BaseListBox, { type ListBoxProps } from './base.component'

export function useSetupListBox(
	props: ListBoxProps,
	{ emit }: Pick<SetupContext, 'emit'>,
	options?: ICollectionAdapterSetupOptions<TListBoxCollectionFacade>,
) {
	const adapter = createVueAdapterContext(ListBoxDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	const collectionAdapter = createVueAdapterContext(
		ListBoxCollectionDescriptor(),
		{
			props,
			// Готовая коллекция снаружи. Дали — фасад работает на ней и своей
			// не создаёт, лишь доложит недостающие расширения в неё же.
			// Не дали — соберёт свою. Развилка в `completeEngine`
			options: { owner: adapter.instance, engine: props.engine },
		},
		{ bundle: adapter.bundle },
	)
		.use(TCollectionExtension, { elevator: VueElevatorFactory })
		.use(TDragAndDropCollectionExtension, { elevator: VueElevatorFactory })
		// Окно обёртки `Virtual` над списком: подхват при сборке, снятие — с
		// уничтожением
		.use(TVirtualCollectionExtension, { elevator: VueElevatorFactory })

	installCollectionAdapterExtensions(collectionAdapter, VueElevatorFactory, options)

	const refsCollection = useCollectionAdapter(collectionAdapter, props, emit)
	const refs = useAdapter(adapter, props, emit)

	return extendBinding(joinBindings(refs, refsCollection), useSplitAttrs())
}

export default {
	name: '_ListBox',
	inheritAttrs: false,
	extends: BaseListBox,
	expose: useExpose(),
	setup(props: ListBoxProps, context: SetupContext) {
		return useSetupListBox(props, context)
	},
}
