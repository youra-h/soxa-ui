import type { TPaginationPickerView } from '@soxa-ui/core'
import { submitPaginationPage } from '@soxa-ui/plugins'
import { DEFAULT_SLOT } from '@soxa-ui/setup'
import { createDetail, lend, ownerAttributes, patch, TKeyedLoop } from '../../adapter'
import { TButtonElement, type TButtonElementProps } from '../button'
import { iconButton, type TIconButton, type TIconButtonSpec } from '../common/icon-button'
import { TInputElement, type TInputElementProps } from '../input'
import { registerPopoverTag, type TPopoverElementProps } from '../popover'

const TPopoverDivElement = registerPopoverTag('div')

const PREV: TIconButtonSpec = {
	embedded: 'pagination.picker-prev',
	iconEmbedded: 'pagination.picker-prev-icon',
	className: 'so-pagination__picker-prev',
	role: 'arrowRight',
}
const NEXT: TIconButtonSpec = {
	embedded: 'pagination.picker-next',
	iconEmbedded: 'pagination.picker-next-icon',
	className: 'so-pagination__picker-next',
	role: 'arrowRight',
}
const GO: TIconButtonSpec = {
	embedded: 'pagination.picker-go',
	iconEmbedded: 'pagination.picker-go-icon',
	className: 'so-pagination__picker-go',
	role: 'arrowRight',
}

type TPage = TPaginationPickerView['pages'][number]

type TPickerParts = {
	view: TPaginationPickerView
	readonly popover: TPopoverElementProps<HTMLDivElement>
	readonly trigger: TButtonElementProps
	readonly title: HTMLElement
	readonly range: HTMLElement
	readonly pages: TKeyedLoop<TPage, number, TButtonElementProps>
	readonly arrows: HTMLElement
	readonly prev: TIconButton
	readonly next: TIconButton
	readonly label: HTMLElement
	readonly input: TInputElementProps
	readonly go: TIconButton
}

const pickers = new WeakMap<HTMLElement, TPickerParts>()

function createPicker(cell: HTMLElement, view: TPaginationPickerView): TPickerParts {
	const document = cell.ownerDocument
	const popover = createDetail(document, TPopoverDivElement, { embedded: 'pagination.picker' })
	const trigger = createDetail(document, TButtonElement, {
		embedded: 'pagination.ellipsis',
		attributes: { type: 'button' },
	})
	const card = document.createElement('div')
	const heading = document.createElement('div')
	const title = document.createElement('span')
	const range = document.createElement('span')
	const pages = document.createElement('div')
	const arrows = document.createElement('div')
	const form = document.createElement('form')
	const label = document.createElement('span')
	const input = createDetail(document, TInputElement, {
		embedded: 'pagination.picker-input',
		attributes: { type: 'number', inputmode: 'numeric' },
	})
	const prev = iconButton(document, PREV, false)
	const next = iconButton(document, NEXT, false)
	const go = iconButton(document, GO, false)

	popover.ctrl = view.popover
	trigger.className = 'so-pagination__ellipsis-trigger'
	trigger.text = '…'
	card.className = 'so-pagination__picker'
	heading.className = 'so-pagination__picker-heading'
	range.setAttribute('aria-live', 'polite')
	range.setAttribute('aria-atomic', 'true')
	pages.className = 'so-pagination__picker-pages'
	arrows.className = 'so-pagination__picker-arrows'
	form.className = 'so-pagination__picker-jump'
	label.className = 'so-pagination__picker-jump-label'
	label.setAttribute('aria-hidden', 'true')
	input.className = 'so-pagination__picker-field'
	input.name = 'page'
	input.size = 'sm'
	go.button.setAttribute('type', 'submit')

	heading.append(title, range)
	arrows.append(prev.button, next.button)
	form.append(label, input, go.button)
	card.append(heading, pages, arrows, form)
	lend(popover, 'trigger', trigger)
	lend(popover, DEFAULT_SLOT, card)

	const parts: TPickerParts = {
		view,
		popover,
		trigger,
		title,
		range,
		pages: new TKeyedLoop(pages, null, (page) => page.position),
		arrows,
		prev,
		next,
		label,
		input,
		go,
	}
	prev.button.addEventListener('click', () => parts.view.prev())
	next.button.addEventListener('click', () => parts.view.next())
	form.addEventListener('submit', (event) => submitPaginationPage(event, parts.view))

	return parts
}

function syncPage(button: TButtonElementProps, page: TPage): void {
	patch(button, { text: page.text })
	ownerAttributes(button, {
		'aria-current': page.current ? 'page' : null,
		'data-selected': page.current ? 'true' : null,
	})
}

function createPage(parts: TPickerParts, page: TPage): TButtonElementProps {
	const button = createDetail(parts.trigger.ownerDocument, TButtonElement, {
		embedded: 'pagination.picker-page',
		attributes: { type: 'button' },
	})
	button.className = 'so-pagination__picker-page'
	button.addEventListener('click', () => parts.view.choose(page.position))

	syncPage(button, page)
	return button
}

export function syncPaginationPicker(
	cell: HTMLElement,
	view: TPaginationPickerView | undefined,
	size: TButtonElementProps['size'],
	variant: TButtonElementProps['variant'],
	disabled: boolean,
): void {
	const existing = pickers.get(cell)

	if (!view) {
		cell.textContent = '…'
		pickers.delete(cell)
		return
	}

	const parts = existing?.popover.ctrl === view.popover ? existing : createPicker(cell, view)

	parts.view = view
	patch(parts.popover, { aria_label: view.name })
	patch(parts.trigger, { size, variant, disabled, aria_label: view.name })
	patch(parts.title, { textContent: view.labels.hiddenPages })
	patch(parts.range, { textContent: view.range })
	patch(parts.label, { textContent: view.labels.jumpLabel })
	patch(parts.input, { aria_label: view.labels.jump })
	patch(parts.arrows, { hidden: !view.paged })
	ownerAttributes(parts.prev.button, {
		'aria-label': view.labels.previousGroup,
		'aria-disabled': String(view.prevDisabled),
		'data-unavailable': String(view.prevDisabled),
	})
	ownerAttributes(parts.next.button, {
		'aria-label': view.labels.nextGroup,
		'aria-disabled': String(view.nextDisabled),
		'data-unavailable': String(view.nextDisabled),
	})
	ownerAttributes(parts.go.button, { 'aria-label': view.labels.jump })
	parts.pages.draw(view.pages, (page) => createPage(parts, page), syncPage)

	if (parts !== existing) {
		pickers.set(cell, parts)
		cell.replaceChildren(parts.popover)
	}
}
