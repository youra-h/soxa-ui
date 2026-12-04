import type { TAriaAttributes, TDatasetAttributes } from '../../../common'
import { TPopover } from '../popover'
import type { IPopover } from '../popover'
import type { IPagination, TPaginationPickerLabels, TPaginationValue } from './types'
import { pageKey, pageNumber, pagePosition } from './window'

export const DEFAULT_PICKER_PAGE_SIZE = 12

const LABELS: TPaginationPickerLabels = {
	hiddenPages: 'Hidden pages',
	previousGroup: 'Previous group of pages',
	nextGroup: 'Next group of pages',
	jump: 'Go to page',
	jumpLabel: 'Go to:',
}

type TPickerButton = {
	readonly aria: TAriaAttributes
	readonly dataset: TDatasetAttributes
}

const CURRENT_PAGE: TPickerButton = {
	aria: { 'aria-current': 'page' },
	dataset: { 'data-selected': 'true' },
}

const OTHER_PAGE: TPickerButton = {
	aria: { 'aria-current': null },
	dataset: { 'data-selected': null },
}

type TPickerPage = TPickerButton & {
	readonly position: number
	readonly text: string
}

function groupButton(name: string, unavailable: boolean): TPickerButton {
	const state = String(unavailable)

	return {
		aria: { 'aria-label': name, 'aria-disabled': state },
		dataset: { 'data-unavailable': state },
	}
}

export type TPaginationPickerView = {
	readonly popover: IPopover
	readonly labels: TPaginationPickerLabels
	readonly name: string
	readonly range: string
	readonly pages: readonly TPickerPage[]
	readonly paged: boolean
	readonly prevButton: TPickerButton
	readonly nextButton: TPickerButton
	readonly prev: () => void
	readonly next: () => void
	readonly choose: (position: number) => void
}

/** One picker belongs to one gap. Its buttons represent positions in the owner's page source. */
export class TPaginationPicker {
	readonly popover = new TPopover({ closable: false, lazyMount: true, placement: 'top-start' })

	private _from = 1
	private _to = 1
	private _offset = 0

	constructor(
		readonly owner: IPagination,
		private readonly _refresh: () => void,
		private readonly _chosen: (value: TPaginationValue) => void,
	) {
		this.popover.events.on('change:open', ({ newValue: open }) => {
			if (!open) return

			const current = pagePosition(owner, owner.value)
			this._offset =
				current >= this._from && current <= this._to
					? Math.floor((current - this._from) / this._size) * this._size
					: 0

			this._refresh()
		})
	}

	setRange(from: number, to: number): void {
		if (from === this._from && to === this._to) return

		this._from = from
		this._to = to
		this._offset = 0
	}

	get view(): TPaginationPickerView {
		const { owner } = this
		const from = this._from + this._offset
		const size = this._size
		const to = Math.min(this._to, from + size - 1)
		const bounds = this._range(this._from, this._to)
		const labels = {
			hiddenPages: owner.pickerLabels?.hiddenPages ?? LABELS.hiddenPages,
			previousGroup: owner.pickerLabels?.previousGroup ?? LABELS.previousGroup,
			nextGroup: owner.pickerLabels?.nextGroup ?? LABELS.nextGroup,
			jump: owner.pickerLabels?.jump ?? LABELS.jump,
			jumpLabel: owner.pickerLabels?.jumpLabel ?? LABELS.jumpLabel,
		}
		const pages: TPickerPage[] = []

		if (this.popover.contentRendered) {
			const length = to - from + 1

			for (let index = 0; index < length; index++) {
				const position = from + index

				pages.push({
					position,
					text: owner.pages?.[position - 1]?.text ?? pageNumber(position, owner.locale),
					...(pageKey(owner, position) === owner.value ? CURRENT_PAGE : OTHER_PAGE),
				})
			}
		}

		return {
			popover: this.popover,
			labels,
			name: labels.hiddenPages + ' ' + bounds,
			range: this._range(from, to),
			pages,
			paged: this._to - this._from + 1 > size,
			prevButton: groupButton(labels.previousGroup, this._offset === 0),
			nextButton: groupButton(labels.nextGroup, to >= this._to),
			prev: this._prev,
			next: this._next,
			choose: this._choose,
		}
	}

	resetGroup(): void {
		this._offset =
			Math.floor(Math.min(this._offset, this._to - this._from) / this._size) * this._size
	}

	private get _size(): number {
		const size = this.owner.pickerPageSize ?? DEFAULT_PICKER_PAGE_SIZE

		return Number.isFinite(size) ? Math.max(1, Math.floor(size)) : DEFAULT_PICKER_PAGE_SIZE
	}

	private _range(from: number, to: number): string {
		const start = pageNumber(from, this.owner.locale)

		return from === to ? start : start + '–' + pageNumber(to, this.owner.locale)
	}

	private readonly _prev = (): void => {
		if (this._offset > 0) this._move(-this._size)
	}

	private readonly _next = (): void => {
		if (this._from + this._offset + this._size <= this._to) this._move(this._size)
	}

	private _move(step: number): void {
		if (!this.popover.open || this.owner.disabled) return

		this._offset += step
		this._refresh()
	}

	private readonly _choose = (position: number): void => {
		const { owner } = this

		if (!this.popover.open || owner.disabled || !Number.isSafeInteger(position)) return

		const value = pageKey(owner, position)

		if (value === undefined) return

		owner.value = value

		if (owner.value !== value) return

		this.popover.open = false
		this._chosen(value)
	}
}
