import type { TPaginationPickerView } from '@soxa-ui/core'

/** Read the page number after the native form has validated it. */
export function submitPaginationPage(
	event: Pick<Event, 'preventDefault' | 'currentTarget'>,
	picker: TPaginationPickerView,
): void {
	event.preventDefault()

	const form = event.currentTarget
	if (!(form instanceof HTMLFormElement)) return

	const input = form.elements.namedItem('page')
	if (input instanceof HTMLInputElement) picker.choose(input.valueAsNumber)
}
