import type { TPaginationPickerView } from '@soxa-ui/core'

/** Submit the text from the page picker form through Pagination's validated selection. */
export function submitPaginationPage(
	event: Pick<Event, 'preventDefault' | 'currentTarget'>,
	picker: TPaginationPickerView,
): void {
	event.preventDefault()

	const form = event.currentTarget
	if (!(form instanceof HTMLFormElement)) return

	const page = new FormData(form).get('page')
	if (typeof page === 'string' && page !== '') picker.choose(Number(page))
}

/** Submit through the form so the jump button and Enter use the same path. */
export function requestPaginationPage(event: Pick<Event, 'currentTarget'>): void {
	const button = event.currentTarget

	if (button instanceof HTMLButtonElement) button.form?.requestSubmit()
}
