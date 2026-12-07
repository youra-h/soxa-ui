import type { TSelectCollectionFacade } from '@soxa-ui/core'
import {
	TCollectionExtension,
	TFieldControlExtension,
	TVirtualCollectionExtension,
	SelectDescriptor,
	SelectCollectionDescriptor,
	installCollectionAdapterExtensions,
	type ICollectionAdapterSetupOptions,
} from '@soxa-ui/setup'
import {
	useAdapter,
	extendBinding,
	joinBindings,
	useExpose,
	useCollectionAdapter,
	VueElevatorFactory,
	roleIcon,
	useSplitAttrs,
	createVueAdapterContext,
	type SetupContext,
} from '../../adapter'
import BaseSelect, { type SelectProps } from './base.component'

/**
 * Два адаптерных контекста, как у ListBox: собственный (пропсы поля) и
 * коллекционный (опции и выбор). Второй получает `owner` и общий `bundle`,
 * чтобы плагины видели коллекцию.
 *
 * Логики здесь нет намеренно. Связка «панель открыта ⇄ слушаем нажатия мимо»
 * живёт в `TDismissPlugin`, координаты панели — в `TAnchorPlugin`, клавиатура
 * — в `TSelectKeyboardPlugin`, жест — в `TSwipePlugin`. Иначе всё это
 * пришлось бы повторить в шести адаптерах и не забыть менять во всех сразу.
 *
 * Якорь панели — `rootElement` из адаптера: разметка отдаёт DOM-узел,
 * а не поведение, и собственной реактивности компоненту не нужно.
 *
 * Поле формы `Field` над Select связывается с ним, а не с его полем: поле —
 * деталь его разметки (`embedded`), и `aria` Select разметка кладёт на него.
 */
export function useSetupSelect(
	props: SelectProps,
	{ emit }: Pick<SetupContext, 'emit'>,
	options?: ICollectionAdapterSetupOptions<TSelectCollectionFacade>,
) {
	const adapter = createVueAdapterContext(SelectDescriptor(), {
		ctrl: props.ctrl,
		props,
	}).use(TFieldControlExtension, { elevator: VueElevatorFactory })

	// Выходы плагинов — третьим аргументом: шаблон раскладывает
	// `dismiss_ownerAttribute` спредом на телепортированную панель

	const collectionAdapter = createVueAdapterContext(
		SelectCollectionDescriptor(),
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
		// Окно обёртки `Virtual` над Select: список панели рисует только
		// видимые опции. Подхват при сборке, снятие — с уничтожением
		.use(TVirtualCollectionExtension, { elevator: VueElevatorFactory })

	installCollectionAdapterExtensions(collectionAdapter, VueElevatorFactory, options)

	const refsCollection = useCollectionAdapter(collectionAdapter, props, emit)
	const refs = useAdapter(adapter, props, emit)

	return extendBinding(joinBindings(refs, refsCollection), {
		/**
		 * Экземпляр `TInput`, которым владеет Select. Не проп (не меняется
		 * за время жизни компонента), поэтому отдаём инстансом —
		 * `<Input :ctrl="field">` берёт его целиком.
		 */
		field: adapter.instance.field,
		arrowIconTag: roleIcon('arrowDown'),
		...useSplitAttrs(),
	})
}

export default {
	name: '_Select',
	inheritAttrs: false,
	extends: BaseSelect,
	expose: useExpose(),
	setup(props: SelectProps, context: SetupContext) {
		return useSetupSelect(props, context)
	},
}
