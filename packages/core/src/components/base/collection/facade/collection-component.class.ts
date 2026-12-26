import { TComponent } from '../../component'
import type { IComponentProps } from '../../component'
import { TCollectionEngine } from './../engine'
import type { IExtension, TPlainExtension } from './../engine'
import type { ICollectionComponentOptions, TCollectionComponentEvents } from './types'

/**
 * The last active facade owns the engine. A previous mount may still be alive
 * when its replacement leaves, for example when Svelte cancels a transition.
 */
const holders = new WeakMap<
	object,
	{ original: unknown; list: TCollectionComponent<any, any, any>[] }
>()

/**
 * Фасад владельца коллекции.
 *
 * Похож на обычный `TComponent`, но внутри держит `TCollectionEngine` (engine + расширения)
 * и релеит события коллекции в собственный `events`. Благодаря этому дескриптор фасада
 * можно собрать обычным `defineComponent` — без `defineCollection`.
 *
 * Дженерик над `TItem` и набором расширений `TExtensions`, поэтому подходит для любой
 * коллекции (tabs, accordion, list, list-box, tree, ...) с любым набором расширений.
 *
 * Набор сужен до `{ plain }`: системные события фасад берёт из `plain`, а его
 * ставит `baseExtensions()` любой коллекции. Без сужения широкий
 * `Record<string, IExtension>` про `plain` ничего не знал, и здесь стояло
 * приведение. Тип элемента у расширения `any` по той же причине, что у
 * `batch` в `TBatchCollectionFacade`: расширения инвариантны по элементу.
 *
 * Владельца фасад пишет в опции движка (`bindOwner`) и снимает
 * (`releaseOwner`). Свой движок наследник привязывает сразу — хранилище его.
 * Чужой — при принятии компонента: запись в чужое хранилище на сборке оставила
 * бы владельца отброшенной сборки.
 *
 * Привязка живёт одно монтирование, как запись реестра bundles, и держит её
 * последнее принятое монтирование из тех, что её брали. Новое монтирование над
 * тем же движком бывает принято раньше, чем снято прежнее: Vue снимает после
 * прохода перерисовки, Svelte — после паузы или ухода прежней ветки, Solid,
 * Angular и Web Components — когда новое место раньше по документу или по
 * дереву. Приём забирает привязку при любом владельце — том же `ctrl` или
 * своём инстансе монтирования без `ctrl`, — снятие держателя отдаёт её
 * предыдущему живому, снятие остальных ничего не меняет. Ошибки «движок занят»
 * нет: в окне перемонтирования два живых владельца законны, и отличить их от
 * двух компонентов потребителя на одном движке нельзя.
 */
export abstract class TCollectionComponent<
	TItem extends object,
	TExtensions extends { plain: TPlainExtension<any> } & Record<string, IExtension<any>>,
	TEvents extends TCollectionComponentEvents<TItem> = TCollectionComponentEvents<TItem>,
> extends TComponent<IComponentProps, TEvents> {
	public readonly engine: TCollectionEngine<TItem, TExtensions>
	private readonly _owner: object | undefined

	constructor(
		props: Partial<IComponentProps> = {},
		options: ICollectionComponentOptions<TItem, TExtensions>,
	) {
		super(props)

		this.engine = options.engine
		this._owner = options.owner

		// Хранилище целиком — состав проброса объявляет карта plain, не список здесь.
		this.events.relayAll(this.extensions.plain.events)

		// Собственные события движка (engine:create).
		this.events.relayAll(this.engine.events)
	}

	/** Make this mount the current holder, preserving any owner it displaces. */
	bindOwner(): void {
		const owner = this._owner

		if (!owner) return

		const current: unknown = this.engine.options.get('owner')
		let binding = holders.get(this.engine)

		if (!binding) {
			// A mount releases its own controller, including a calendar opened by DatePicker.
			binding = { original: current === owner ? undefined : current, list: [] }
			holders.set(this.engine, binding)
		}

		const { list } = binding
		const index = list.indexOf(this)

		if (index >= 0) list.splice(index, 1)
		list.push(this)

		if (current !== owner) this.engine.options.set({ owner })
	}

	/**
	 * Restore the previous live mount or the owner displaced by the first mount.
	 * An explicit application change, including clearing the owner, takes precedence.
	 */
	releaseOwner(): void {
		const binding = holders.get(this.engine)
		if (!binding) return

		const { list } = binding
		const index = list.indexOf(this)

		if (index < 0) return

		list.splice(index, 1)

		if (list.length === 0) holders.delete(this.engine)

		// Removing an earlier mount leaves the current holder in charge.
		if (index < list.length) return

		const owner = list.at(-1)?._owner ?? binding.original

		if (this.engine.options.get('owner') === this._owner && owner !== this._owner) {
			this.engine.options.set({ owner })
		}
	}

	get extensions(): TExtensions {
		return this.engine.extensions
	}

	batch(action: () => void): void {
		this.engine.batch(action)
	}
}
