import { expect, it } from 'vitest'
import { commands, userEvent } from 'vitest/browser'
import { h } from 'vue'
import { Button, ToggleButton, ListBox, Tags } from '@soxa-ui/vue'
import { find, style } from './colors'
import { render } from './render'
import '@soxa-ui/theme-burg'

const transparent = 'rgba(0, 0, 0, 0)'

it.each(['burg', 'burg-dark'])(
	'keeps none transparent on Button, ToggleButton and collection rows in %s',
	async (theme) => {
		const scene = render({
			render: () =>
				h('div', { 'data-so-theme': theme }, [
					h(Button, { view: 'none', variant: 'positive', text: 'Action' }),
					h(ToggleButton, {
						view: 'none',
						variant: 'negative',
						text: 'Toggle',
						pressed: true,
					}),
					h(ListBox, { view: 'none', indicator: 'none', value: 'first' }, () => [
						h(ListBox.Item, { value: 'first', text: 'First' }),
					]),
				]),
		})
		for (const selector of [
			'.so-button:not(.so-toggle-button)',
			'.so-toggle-button',
			'.so-list-box-item .so-button',
		]) {
			const button = find(selector, scene)
			const check = () => {
				expect(style(button).backgroundColor).toBe(transparent)
				expect(style(button, '::after').backgroundColor).toBe(transparent)
				expect(style(button, '::after').borderTopColor).toBe(transparent)
			}
			check()
			await userEvent.hover(button)
			check()
			await commands.mouseDown()
			try {
				check()
			} finally {
				await commands.mouseUp()
			}
			check()
		}
		// An explicit none remains keyboard reachable and keeps Burg's focus indicator.
		const button = find('button.so-button', scene)
		button.focus()
		await userEvent.keyboard('{Tab}')
		const toggle = find('.so-toggle-button', scene)
		expect(toggle.matches(':focus-visible')).toBe(true)
		expect(style(toggle).outlineStyle).toBe('solid')
	},
)

it.each(['burg', 'burg-dark'])(
	'removes the tag surface for none in %s, including hover and selection',
	async (theme) => {
		const scene = render({
			render: () =>
				h('div', { 'data-so-theme': theme }, [
					h(Tags, { view: 'none', mode: 'single', value: 'first' }, () => [
						h(Tags.Item, { value: 'first', text: 'First' }),
					]),
				]),
		})
		const tag = find('.so-tags-item', scene)
		const row = find('.so-button:not(.so-tags-item__close)', tag)
		const check = () => {
			expect(style(tag).backgroundColor).toBe(transparent)
			expect(style(tag).borderTopColor).toBe(transparent)
		}
		await expect.poll(() => tag.dataset.selected).toBe('true')
		check()
		await userEvent.hover(row)
		check()
	},
)
