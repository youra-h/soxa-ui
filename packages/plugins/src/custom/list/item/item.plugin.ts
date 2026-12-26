import type { IComponentView } from '@soxa-ui/core'
import { TBasePlugin } from '../../../base'
import type { IPluginContext } from '../../../base'
import type { TListItemPluginEvents } from './types'

/**
 * TListItemPlugin — состояние подсветки элемента списка (клавиатурная навигация).
 *
 * Не управляет выбором: выбор элемента выполняется selection-расширением коллекции.
 * Плагин лишь хранит флаг `highlighted`, которым управляет TListKeyboardPlugin.
 *
 * Подсветку отдаёт теме сам — через `data-highlighted`. Раньше это делал
 * шаблон, и два компонента успели разойтись: ListBox отдавал значение сырым,
 * Select приводил его через `String(!!value)`. Оба варианта работали по
 * случайности; здесь преобразование одно и живёт рядом с состоянием.
 *
 * В DOM плагин не ходит — пишет в набор, а раскладывает его шаблон, синхронно.
 */
export class TListItemPlugin extends TBasePlugin<any, TListItemPluginEvents> {
	private _instance: IComponentView | null = null
	private _highlighted = false

	override install(ctx: IPluginContext, options?: object): void {
		super.install(ctx, options)

		this._instance = ctx.getInstance<IComponentView>()
		this._apply()

		if (this.pluginMount?.patches.props) this._whenAccepted(() => this._apply())
	}

	get highlighted(): boolean {
		return this._highlighted
	}

	set highlighted(value: boolean) {
		const oldHighlighted = this.highlighted

		if (this._highlighted === value) return

		this._highlighted = value
		this._apply()

		this.events.emit('change:highlighted', { newValue: value, oldValue: oldHighlighted })
	}

	private _apply(): void {
		const mount = this.pluginMount

		if (mount?.patches.props) {
			mount.patch('dataset', { 'data-highlighted': String(this._highlighted) })

			return
		}

		this._instance?.dataset.add('highlighted', this._highlighted)
	}

	override destroy(): void {
		this._instance = null

		super.destroy()
	}
}
