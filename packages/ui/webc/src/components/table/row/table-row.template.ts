/**
 * Шаблон строки таблицы: ячейка выбора с чекбоксом, пока выбор включён, и
 * ячейки колонок петлёй по ключу — узел живёт, пока жива колонка, и с ним
 * фокус сетки. Нажатие по строке ловит плагин сетки таблицы.
 */

import type {
	ICheckBox,
	ITableRow,
	TAriaAttributes,
	TTableCell,
	TTableRowCollectionFacade,
} from '@soxa-ui/core'
import {
	TKeyedLoop,
	bind,
	sampleRefresh,
	storeSample,
	updateSamples,
	createDetail,
	ownerAttributes,
	type ITemplate,
	type ITemplateContext,
	patch,
} from '../../../adapter'
import { TCheckBoxElement, type TCheckBoxElementProps } from '../../check-box'

type TRowContext = ITemplateContext<ITableRow, TTableRowCollectionFacade>

type TSelectCell = {
	readonly cell: HTMLTableCellElement
	readonly checkBox: TCheckBoxElementProps
	readonly ctrl: ICheckBox
}

const loops = new WeakMap<HTMLElement, TKeyedLoop<TTableCell, string, HTMLTableCellElement>>()

const selects = new WeakMap<HTMLElement, TSelectCell>()

/** Ключ ячейки — колонка и тег: колонка, ставшая заголовком строки, — новый узел. */
function keyOf(cell: TTableCell): string {
	return `${cell.column.uid}:${cell.rowHeader ? 'th' : 'td'}`
}

/** Класс один: тема различает ячейки тегом. */
function cellOf(root: HTMLElement, cell: TTableCell): HTMLTableCellElement {
	const node = root.ownerDocument.createElement(cell.rowHeader ? 'th' : 'td')

	node.className = 'so-table-row__cell'

	if (cell.rowHeader) node.setAttribute('scope', 'row')

	return node
}

type TColumn = TTableCell['column']

const boundCells = new WeakSet<Element>()
const rowSamples = new WeakMap<Element, Map<TColumn, () => void>>()

/** Only visit mounted rows, and only the bound copy belonging to this column. */
export function refreshColumnSamples(body: HTMLTableSectionElement, column: TColumn): void {
	for (const row of body.rows) rowSamples.get(row)?.get(column)?.()
}

/** Bound samples live with the keyed cell. Static copies keep their per-record lifetime. */
function fill(ctx: TRowContext, node: HTMLTableCellElement, cell: TTableCell): void {
	if (!boundCells.has(node)) {
		const copy = ctx.sample('cell')

		if (!copy) {
			patch(node, { textContent: cell.text })

			return
		}

		if (storeSample(node, copy)) boundCells.add(node)

		node.replaceChildren(copy)

		if (!boundCells.has(node)) return
	}

	let samples = rowSamples.get(ctx.root)

	if (!samples) {
		const mounted = new Map<TColumn, () => void>()

		// A row can change (for example disabled) without emitting new cells.
		sampleRefresh.set(ctx.root, () => {
			for (const refresh of mounted.values()) refresh()
		})
		rowSamples.set(ctx.root, mounted)
		samples = mounted
	}

	samples.set(cell.column, () =>
		updateSamples(node, { row: ctx.ctrl, column: cell.column, value: cell.value }),
	)
}

function cellAttributes(node: HTMLTableCellElement, cell: TTableCell, aria?: TAriaAttributes) {
	ownerAttributes(node, { ...cell.dataset, ...aria, ...cell.aria })
}

/** Отметку и клик чекбокса ведёт таблица: ни значения, ни обработчиков здесь нет. */
function selectOf(ctx: TRowContext, ctrl: ICheckBox): TSelectCell {
	const { ownerDocument } = ctx.root
	const cell = ownerDocument.createElement('td')
	const checkBox = createDetail(ownerDocument, TCheckBoxElement, { embedded: 'table.select' })

	cell.className = 'so-table-row__select'
	// Экземпляр и имя — до вставки: сборка чекбокса берёт их при подключении
	checkBox.ctrl = ctrl

	if (ctx.state.rowHeaderId !== undefined) checkBox.aria_labelledBy = ctx.state.rowHeaderId

	cell.appendChild(checkBox)

	return { cell, checkBox, ctrl }
}

export const tableRowTemplate: ITemplate<ITableRow, TTableRowCollectionFacade> = {
	create: (root) => {
		loops.set(root, new TKeyedLoop(root, null, keyOf))

		return {
			slots: { cell: { mode: 'sample' } },
		}
	},

	bindings: [
		bind(['selecting', 'rowHeaderId', 'cellAria'], (ctx) => {
			const { root, state, facade } = ctx
			// Только в этой ветке: геттер item-адаптера таблицы чекбокс создаёт
			const ctrl =
				state.selecting === true ? facade?.context?.adapters.table.checkBox : undefined
			let select = selects.get(root)

			if (select && select.ctrl !== ctrl) {
				select.cell.remove()
				selects.delete(root)
				select = undefined
			}

			if (!ctrl) return

			if (!select) {
				select = selectOf(ctx, ctrl)
				selects.set(root, select)
				root.prepend(select.cell)
			} else if (select.checkBox.aria_labelledBy !== state.rowHeaderId) {
				select.checkBox.aria_labelledBy = state.rowHeaderId
			}

			ownerAttributes(select.cell, state.cellAria)
		}),

		// Копии образца — на смену ячеек строки; выбор их не перестраивает
		bind('cells', (ctx) => {
			rowSamples.get(ctx.root)?.clear()

			loops.get(ctx.root)?.draw(
				ctx.state.cells ?? [],
				(cell) => {
					const node = cellOf(ctx.root, cell)

					fill(ctx, node, cell)

					return node
				},
				(node, cell) => fill(ctx, node, cell),
			)
		}),

		// Наборы ячеек — и на смену набора ячеек строки, когда сами ячейки те же
		bind(['cells', 'cellAria'], ({ root, state }) => {
			const loop = loops.get(root)

			if (!loop) return

			for (const cell of state.cells ?? []) {
				const node = loop.elementOf(cell)

				if (node) cellAttributes(node, cell, state.cellAria)
			}
		}),
	],
}
