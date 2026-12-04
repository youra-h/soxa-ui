import { expect, it } from 'vitest'
import { commands, userEvent } from 'vitest/browser'
import { h, nextTick } from 'vue'
import { TToggleGroup } from '@soxa-ui/core'
import { Button, ToggleButton, ToggleGroup, ListBox, Tags } from '@soxa-ui/vue'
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

it.each(['burg', 'burg-dark'])(
	'applies every ToggleGroup view to its segments while retaining the outer frame in %s',
	async (theme) => {
		const ctrl = new TToggleGroup({ view: 'filled' })
		const scene = render({
			render: () =>
				h('div', { 'data-so-theme': theme }, [
					h(ToggleGroup, { ctrl, mode: 'single' }, () => [
						h(ToggleGroup.Item, { value: 'first', text: 'First' }),
						h(ToggleGroup.Item, { value: 'second', text: 'Second' }),
					]),
				]),
		})
		const group = find('.so-toggle-group', scene)
		const first = find('.so-toggle-group-item', group)
		const second = find('.so-toggle-group-item + .so-toggle-group-item', group)
		await userEvent.click(first)
		await expect.poll(() => first.getAttribute('aria-pressed')).toBe('true')
		const frame = () => [
			style(group).backgroundColor,
			style(group).borderTopColor,
			style(group).borderTopWidth,
		]
		const originalFrame = frame()
		const appearance = (element: HTMLElement) => [
			style(element, '::after').backgroundColor,
			style(element, '::after').borderTopColor,
		]
		const idle: Record<string, string[]> = {}
		for (const view of ['filled', 'outlined', 'plain', 'none'] as const) {
			ctrl.view = view
			await nextTick()
			for (const item of [first, second])
				expect(item.classList.contains('so-button--view-' + view)).toBe(true)
			expect(frame()).toEqual(originalFrame)
			idle[view] = appearance(second)
		}
		expect(idle.filled[0]).not.toBe(transparent)
		expect(idle.outlined[0]).toBe(transparent)
		expect(idle.outlined[1]).not.toBe(transparent)
		expect(idle.plain).toEqual([transparent, transparent])
		expect(idle.none).toEqual([transparent, transparent])
		expect(appearance(first)).toEqual([transparent, transparent])
		await userEvent.hover(first)
		expect(appearance(first)).toEqual([transparent, transparent])
		await commands.mouseDown()
		try {
			expect(appearance(first)).toEqual([transparent, transparent])
		} finally {
			await commands.mouseUp()
		}
		// Unlike none, plain still highlights an unselected segment on hover.
		ctrl.view = 'plain'
		await nextTick()
		await userEvent.hover(second)
		expect(appearance(second)[0]).not.toBe(transparent)
		ctrl.view = 'none'
		await nextTick()
		expect(appearance(second)).toEqual([transparent, transparent])
		first.focus()
		await userEvent.keyboard('{ArrowRight}')
		await expect.poll(() => document.activeElement).toBe(second)
		expect(second.matches(':focus-visible')).toBe(true)
		expect(style(second).outlineStyle).toBe('solid')
	},
)
