import {
	RadioGroupCollectionDescriptor,
	RadioGroupDescriptor,
	TCollectionExtension,
	TFieldControlExtension,
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
} from '@soxa-ui/setup'
import type { IRadioGroup, IRadioGroupProps, TRadioGroupCollectionFacade } from '@soxa-ui/core'
import {
	AngularElevatorFactory,
	createAngularAdapterContext,
	joinBindings,
	useAdapter,
	useCollectionAdapter,
} from '../../adapter'
import type { TBinding } from '../../adapter'

/** Группа радио: поле `Field` связывается с группой, а радио внутри связку поля не берут. */
export function setupRadioGroup(
	ctrl: IRadioGroup | undefined,
	props: object,
	engine: IRadioGroupProps['engine'],
	options?: ICollectionAdapterSetupOptions<TRadioGroupCollectionFacade>,
): TBinding<IRadioGroup, TRadioGroupCollectionFacade> {
	const adapter = createAngularAdapterContext(RadioGroupDescriptor(), { ctrl, props }).use(
		TFieldControlExtension,
		{ elevator: AngularElevatorFactory },
	)
	const owner = useAdapter(adapter)

	const collectionAdapter = createAngularAdapterContext(
		RadioGroupCollectionDescriptor(),
		{ props, options: { owner: adapter.instance, engine } },
		{ bundle: adapter.bundle },
	).use(TCollectionExtension, { elevator: AngularElevatorFactory })

	installCollectionAdapterExtensions(collectionAdapter, AngularElevatorFactory, options)

	return joinBindings(owner, useCollectionAdapter(collectionAdapter))
}
