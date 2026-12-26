import { getCurrentInstance, inject, isProxy, toRaw, useId } from 'vue'
import { TBatchCollectionFacade, TComponent } from '@soxa-ui/core'
import {
	createAdapterContext,
	TCollectionPreparation,
	collectionPreparationConfig,
	collectionInitialSourceOf,
} from '@soxa-ui/setup'
import { LOCALE_KEY } from '../locale/key'
import { VueElevatorFactory } from '../elevator/factory'

/** Preserve controller identity when a Vue ref wraps an array or a copy contains proxies. */
export function collectionProps(props: object, ctor: { prototype: unknown }): object {
	if (!(ctor.prototype instanceof TBatchCollectionFacade)) return props

	const items: unknown = Reflect.get(props, 'items')
	if (!Array.isArray(items)) return props

	// Inspect the raw array first so an ordinary data source creates no Vue dependencies.
	const raw: unknown[] = toRaw(items)
	const wrapped = raw !== items
	const hasProxy = raw.some((item) => item instanceof TComponent && (wrapped || isProxy(item)))

	if (!hasProxy) return props

	const models = items.map((item: unknown) => (item instanceof TComponent ? toRaw(item) : item))

	return new Proxy(props, {
		get: (target, key) => (key === 'items' ? models : Reflect.get(target, key)),
	})
}

/** Vue's generated Boolean defaults are not explicitly supplied model inputs. */
function initialAssemblyProps<T extends object>(props: T): T {
	const source = collectionInitialSourceOf(VueElevatorFactory)
	const ctrl: unknown = toRaw(Reflect.get(props, 'ctrl'))

	if (
		Reflect.get(props, 'initial') === undefined &&
		(typeof ctrl !== 'object' || ctrl === null || source?.ordinal(ctrl) === undefined)
	)
		return props

	const raw = getCurrentInstance()?.vnode.props ?? {}

	return new Proxy(props, {
		get(target, key, receiver) {
			if (typeof key !== 'string') return Reflect.get(target, key, receiver)

			const kebab = key.replace(/[A-Z]/g, (letter) => '-' + letter.toLowerCase())

			return Object.hasOwn(raw, key) || Object.hasOwn(raw, kebab)
				? toRaw(Reflect.get(target, key, receiver))
				: undefined
		},
	})
}

/** Снимает Vue-прокси со значений верхнего уровня объекта, не заглядывая внутрь. */
function stripTopLevelProxies<T extends object>(value: T): T {
	return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, toRaw(v)])) as T
}

/**
 * Обёртка над `createAdapterContext` из `@soxa-ui/setup`, единственное место,
 * где Vue-компонентам нужен `toRaw`. Снимает прокси с `ctrl` и со значений
 * верхнего уровня `options` (в частности, `engine` коллекционного контекста)
 * перед тем, как отдать их ядру, которое `vue` не импортирует и о прокси не
 * знает. Имя `engine` обёртке знать не нужно: `toRaw` на значении без прокси
 * ничего не меняет.
 *
 * Цепочка `.use(...)` остаётся на месте вызова, как и раньше — набора
 * расширений по умолчанию обёртка не собирает (см. AGENTS.md, «Vue collection
 * setup»).
 *
 * Здесь же — id монтирования (`mountId`) от `useId`: от него плагины строят
 * `id` частей. Счётчик процесса на сервере общий для всех запросов, и `id` от
 * него расходились бы при гидратации, а `useId` Vue выводит из места
 * компонента в дереве. Обёртку зовёт `setup()` компонента, поэтому у `useId`
 * есть текущий компонент. Id монтирования, заданный опцией явно, остаётся за
 * тем, кто его задал.
 *
 * Там же — локаль поддерева (`locale`): источник ближайшего `LocaleProvider`
 * выше по дереву (`inject`). Провайдера нет — опция не задана, и у набора
 * своя английская. Локаль, заданная опцией явно, тоже остаётся за тем, кто её
 * задал.
 *
 * Сигнатура — сама `createAdapterContext`: своих параметров типа у обёртки
 * нет, контракт контекста выводится из дескриптора там же, где и у остальных
 * адаптеров.
 */
export const createVueAdapterContext: typeof createAdapterContext = (descriptor, options, config) =>
	createAdapterContext(
		descriptor,
		{
			...options,
			props: options.props && collectionProps(options.props, descriptor.ctor),
			ctrl: toRaw(options.ctrl),
			options:
				options.options !== undefined ? stripTopLevelProxies(options.options) : undefined,
			mountId: options.mountId ?? useId(),
			locale: options.locale ?? inject(LOCALE_KEY, undefined),
		},
		collectionPreparationConfig(
			descriptor,
			config,
			() => new TCollectionPreparation(VueElevatorFactory, undefined, initialAssemblyProps),
		),
	)
