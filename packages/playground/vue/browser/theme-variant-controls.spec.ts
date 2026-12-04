import { afterEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { useIcons, useTheme as installTheme } from '@soxa-ui/setup'
import * as material from '@soxa-ui/icons-material'
import oren from '@soxa-ui/theme-oren/setup'
import { useTheme } from '../src/composables/useTheme'
import { router } from '../src/router'
import { renderStand } from './stand'
import '@soxa-ui/theme-oren'
import '../src/styles.css'

useIcons(material)
installTheme(oren)
const { theme } = useTheme()
afterEach(() => {
	theme.value = 'oren'
})

function required<T>(value: T | null | undefined): T {
	if (value == null) throw new Error('Expected the variant control or preview to be mounted')
	return value
}

it('keeps variant visible and resets both previews to normal when Burg narrows its options', async () => {
	theme.value = 'oren'
	await page.viewport(1200, 900)
	await router.push('/vue/tabs')
	renderStand()
	const row = () =>
		required(
			[...document.querySelectorAll('.pg-prop')].find(
				(node) => node.querySelector('.pg-prop__name')?.textContent?.trim() === 'variant',
			),
		)
	await expect.poll(() => row()).toBeTruthy()
	const trigger = () =>
		required(row().querySelector<HTMLElement>('.pg-prop__head > .so-field__control .so-select'))
	const options = () => {
		const combobox = required(trigger().querySelector('[role=combobox]'))
		const list = required(
			document.getElementById(required(combobox.getAttribute('aria-controls'))),
		)
		return [...list.querySelectorAll<HTMLElement>('[role=option]')]
	}
	await userEvent.click(trigger())
	const positive = () =>
		required(options().find((node) => node.textContent?.trim() === 'positive'))
	await expect.poll(() => positive()).toBeTruthy()
	await userEvent.click(positive())
	await expect
		.poll(() => row().querySelectorAll('.pg-col .so-tabs--variant-positive').length)
		.toBe(2)
	theme.value = 'burg'
	await expect
		.poll(() => row().querySelectorAll('.pg-col .so-tabs--variant-normal').length)
		.toBe(2)
	await userEvent.click(trigger())
	await expect.poll(() => options().map((node) => node.textContent?.trim())).toEqual(['normal'])
})
