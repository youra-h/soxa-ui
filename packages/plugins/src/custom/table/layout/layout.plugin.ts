import type { ITable, TTableCollection } from '@soxa-ui/core'
import { TBasePlugin } from '../../../base'
import type { IPluginContext } from '../../../base'
import { tableViewportOf } from '../viewport'
import { TElementPlugin } from '../../element'
import { TCollectionBundlesPlugin } from '../../collection'
import type { TTableLayoutPluginEvents } from './types'

/** Ребёнок узла с классом — только прямые дети: во вложенной таблице свои шапки. */
function childOf(node: Element, className: string): Element | null {
	return Array.from(node.children).find((child) => child.classList.contains(className)) ?? null
}

/** Unset padding and borders can be empty in a simulated DOM. */
const px = (value: string): number => parseFloat(value) || 0

/** Preserve fractional CSS pixels until the selection width has been deducted. */
function contentWidth(viewport: Element): number {
	const client = viewport.clientWidth

	if (!client) return 0

	const style = getComputedStyle(viewport)
	const padding = px(style.paddingLeft) + px(style.paddingRight)
	const border = px(style.borderLeftWidth) + px(style.borderRightWidth)
	const width = parseFloat(style.width)
	const inner = style.boxSizing === 'border-box' ? width - border - padding : width

	if (!Number.isFinite(inner)) return Math.max(0, client - padding)

	// A one-pixel difference can be rounding alone. Only deduct a larger gutter.
	const diff = Math.round(inner + padding) - client
	const gutter = diff > 1 ? diff : 0

	return Math.max(0, inner - gutter)
}

/**
 * Measures the space available to the core's column layout, excluding the
 * selection header. A missing viewport leaves flexible widths to the theme.
 *
 * The table needs its first measurement before paint so wrapped cells
 * do not briefly increase the page height. Subsequent measurements run once
 * per frame outside ResizeObserver because column widths affect row heights
 * and can resize both observed elements.
 *
 * Detaching clears the measurement on an external engine that can outlive
 * the table.
 */
export class TTableLayoutPlugin extends TBasePlugin<ITable, TTableLayoutPluginEvents> {
	private _owner: ITable | null = null
	private _engine: TTableCollection | null = null
	private _root: Element | null = null
	private _viewport: Element | null = null
	private _observer: ResizeObserver | null = null
	private _frame: number | null = null
	/** The viewport content width in CSS pixels. */
	private _inner = 0

	override install(ctx: IPluginContext): void {
		super.install(ctx)

		this._owner = ctx.getInstance<ITable>() ?? null

		const element = ctx.get(TElementPlugin)

		const bind = () => {
			if (this._root) this._detach()

			const node = element?.element

			if (!node) return

			// Bind can precede insertion. Wait for the mount to finish, even inside a frame.
			queueMicrotask(() => {
				if (element.element === node) this._attach(node)
			})
		}

		this._listenTo(element?.events, 'bind', bind)

		// A prepared mount may already have a root when its subscriptions start.
		this._whenAccepted(bind)

		this._listenTo(ctx.get(TCollectionBundlesPlugin)?.events, 'engine:bound', (engine) => {
			this._engine = engine

			if (this._inner > 0) this._measure()
		})
	}

	override destroy(): void {
		this._detach()
		this._observer = null
		this._owner = null
		this._engine = null

		super.destroy()
	}

	private _attach(root: Element): void {
		if (!this._owner || this._viewport) return

		const viewport = tableViewportOf(this._owner, root)

		if (!viewport) return

		this._root = root
		this._viewport = viewport

		const observer = (this._observer ??= new ResizeObserver(this._onResize))

		observer.observe(viewport)
		observer.observe(root)

		this._inner = contentWidth(viewport)

		if (this._inner > 0) this._measure()
	}

	private _detach(): void {
		this._observer?.disconnect()
		this._cancel()

		this._root = null
		this._viewport = null
		this._inner = 0
		this._engine?.extensions.columns.notifySpace(0)
	}

	/** Ячейка колонки выбора в шапке своей таблицы — прямыми детьми. */
	private _selectOf(root: Element): Element | null {
		const owner = this._owner

		if (!owner) return null

		const head = childOf(root, owner.classes.resolve('__head'))
		const row = head && childOf(head, owner.classes.resolve('__head-row'))

		return row && childOf(row, owner.classes.resolve('__select'))
	}

	/** Ширину окна наблюдатель отдаёт сам; замер — в кадре. */
	private readonly _onResize = (entries: ResizeObserverEntry[]): void => {
		for (const entry of entries) {
			if (entry.target === this._viewport) this._inner = entry.contentRect.width
		}

		this._schedule()
	}

	/** Замер — раз в кадр: подряд идущие поводы схлопываются в один. */
	private _schedule(): void {
		if (this._frame !== null || !this._viewport) return

		this._frame = requestAnimationFrame(() => {
			this._frame = null
			this._measure()
		})
	}

	private _cancel(): void {
		if (this._frame === null) return

		cancelAnimationFrame(this._frame)
		this._frame = null
	}

	private _measure(): void {
		const root = this._root
		const columns = this._engine?.extensions.columns

		if (!root || !columns) return

		const select = this._selectOf(root)
		const taken = select ? select.getBoundingClientRect().width : 0

		columns.notifySpace(Math.max(0, Math.floor(this._inner - taken)))
	}
}
