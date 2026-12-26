/**
 * Assemble one mount in descriptor order. Owned models receive constructor
 * inputs once. Existing controllers normally receive initial setters here.
 * An adapter that provides the controller's constructor props on a private
 * mount defers these setters until attach. Ordinary plugin gates keep their
 * own acceptance policy.
 *
 * Each mount owns its descriptor plugins and the registry announcement.
 * Shared facades reuse that bundle and must never seed it a second time.
 */

import { CommonProfile, PLUGIN_PROPS } from '../../naming'
import type { IComponentDescriptor, IPluginsContract } from '../../define'
import { assembling } from '../exchange/assembling.class'
import { TInputPort } from '../exchange/input-port.class'
import { TMember, TPreparedMember } from '../exchange/member.class'
import type { IMemberSpec } from '../exchange/types'
import { TSurface } from '../surface'
import { TAdapterContext } from './adapter-context.class'
import { TControllerInputs } from './controller-inputs.class'
import { TOwnBundle } from './own-bundle.class'
import { TSharedBundle } from './shared-bundle.class'
import type {
	IAdapterContext,
	IAdapterContextConfig,
	IAdapterContextOptions,
	IBundleTenancy,
	TContextContract,
} from './types'

/**
 * Пропсы связки, а не инстанса: `ctrl` и `embedded` читаются один раз при
 * сборке и в обмене не участвуют, `pluginProps` принимает связка
 * (`TExternalPlugins`). Это имена опций самого `createAdapterContext`.
 */
const MOUNT_PROPS: ReadonlySet<string> = new Set(['ctrl', 'embedded', PLUGIN_PROPS])

const instanceSpecs = new WeakMap<IComponentDescriptor, IMemberSpec>()

/**
 * Описание участника-инстанса: пропсы и события дескриптора без пропсов
 * связки. Одно на дескриптор, а не фильтр на каждое монтирование: по нему
 * обмен находит таблицу маршрутов своего типа (`TRouting`).
 */
function instanceSpecOf(descriptor: IComponentDescriptor): IMemberSpec {
	let spec = instanceSpecs.get(descriptor)

	if (!spec) {
		spec = Object.freeze({
			props: Object.freeze(
				descriptor.props.filter((prop) => !MOUNT_PROPS.has(prop.name.name)),
			),
			events: descriptor.events,
		})
		instanceSpecs.set(descriptor, spec)
	}

	return spec
}

/** Не задан опцией — читается из пропсов: проп объявлен у всех компонентов, и помнить отдельный шаг не обязан ни один адаптер. */
function embeddedOf(options: IAdapterContextOptions): string | undefined {
	if (options.embedded !== undefined) return options.embedded

	const value: unknown = options.props ? Reflect.get(options.props, 'embedded') : undefined

	return typeof value === 'string' ? value : undefined
}

/**
 * Тип контекста выводится из дескриптора, дженерики адаптер не пишет.
 *
 * Инстанс сводится из двух источников — `ctor` дескриптора и `ctrl`. Адаптер
 * объявляет `ctrl` интерфейсом ядра (`IButton`), класс дескриптора
 * (`TButton`) его реализует, и контекст обещает интерфейс: под `ctrl` приходит
 * любая его реализация. `ctrl` чужого компонента не компилируется — класс
 * дескриптора его тип не реализует.
 */
export function createAdapterContext<TInstance extends object, TPlugins extends IPluginsContract>(
	descriptor: IComponentDescriptor<TContextContract<TInstance, TPlugins>>,
	options: IAdapterContextOptions<TInstance>,
	config: IAdapterContextConfig = {},
): IAdapterContext<TContextContract<TInstance, TPlugins>> {
	// Resolve the assembly before choosing a model or installing plugins.
	const prepared = config.preparation?.prepare(descriptor, options, config)
	options = prepared?.options ?? options

	const mount = options.pluginMount
	const props = options.props ?? {}
	const embedded = embeddedOf(options)

	const instance = options.ctrl ?? new descriptor.ctor(props, options.options ?? {})

	// Existing mounts observe one assembly even when plugins write synchronously.
	return assembling.run(instance, () => {
		const owner = new TMember(instance, instanceSpecOf(descriptor))
		const surface = TSurface.of(descriptor, CommonProfile)
		const pending =
			options.ctrl && mount?.patches.props
				? new TControllerInputs(mount, descriptor, owner, surface, props)
				: undefined

		const tenancy: IBundleTenancy =
			config.bundle === undefined && descriptor.plugins.length > 0
				? new TOwnBundle(descriptor, instance, { embedded }, options)
				: new TSharedBundle(descriptor, config.bundle ?? null)

		const own = tenancy.members()
		const members = [
			pending ? new TPreparedMember(instance, owner.spec, pending) : owner,
			...own,
		]

		const plugins = tenancy.seeded(own)
		const seeded = options.ctrl && !pending ? [owner, ...plugins] : plugins

		if (seeded.length > 0) TInputPort.seed(seeded, surface, props)
		if (!pending) tenancy.complete()

		const context = new TAdapterContext<TContextContract<TInstance, TPlugins>>(
			descriptor,
			instance,
			tenancy,
			members,
			props,
			embedded,
		)

		if (pending) {
			const accept = () => {
				context.events.off('attach', accept)
				pending.accept(instance)
				tenancy.complete()
			}

			context.events.on('attach', accept)
		}

		try {
			prepared?.complete?.(context)
		} catch (error) {
			// A failed completion must release the plugins and state already assembled above.
			context.destroy()

			throw error
		}

		return context
	})
}
