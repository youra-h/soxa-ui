/**
 * The standalone ListBox has a border. The Playground menu drops that border
 * and leaves its keyboard focus ring visible within the sidebar column.
 *
 * The navigation suite checks menu groups, and list-groups.spec.ts checks the
 * positioning of group labels and separators.
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, cleanup } from './render'
import { userEvent } from 'vitest/browser'
import { defineComponent, h } from 'vue'
import { ListBox } from '@soxa-ui/vue'
import { router } from '../src/router'
import AppSidebar from '../src/components/AppSidebar.vue'
import { expectRingInsideHorizontally } from './focus-ring'

import '@soxa-ui/theme-oren'
import '../src/styles.css'

const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

/** Узел по селектору; нет его — тест падает здесь, а не на чтении свойства. */
const find = (selector: string): HTMLElement => {
	const element = document.querySelector(selector)

	if (!(element instanceof HTMLElement)) throw new Error(`${selector}: HTML-узла нет`)

	return element
}

/** Толщина рамки по четырём сторонам. */
const borderOf = (element: Element): string[] => {
	const style = getComputedStyle(element)

	return [
		style.borderTopWidth,
		style.borderRightWidth,
		style.borderBottomWidth,
		style.borderLeftWidth,
	]
}

beforeEach(async () => {
	await router.push('/vue/button')
	await router.isReady()

	render(AppSidebar, { plugins: [router] })
	await nextFrame()
})

afterEach(() => {
	cleanup()
})

describe('меню страницы свойств', () => {
	it('рамки у меню нет, а у ListBox вне оболочки — есть', async () => {
		render(
			defineComponent({
				render: () => h(ListBox, { class: 'plain', items: [{ value: 'a', text: 'Один' }] }),
			}),
		)
		await nextFrame()

		// Рамка темы на месте — значит, снимает её именно правило оболочки
		expect(borderOf(find('.so-list-box.plain'))).toEqual(['1px', '1px', '1px', '1px'])
		expect(borderOf(find('.pg__menu'))).toEqual(['0px', '0px', '0px', '0px'])
	})

	it('кольцо клавиатурного фокуса целиком видно в колонке меню', async () => {
		// Перед списком в колонке одна остановка Tab — ссылка «Витрина»
		const menu = find('.pg__menu')
		find('.pg__sidebar a').focus()
		expect(getComputedStyle(menu).outlineStyle).toBe('none')
		await userEvent.keyboard('{Tab}')

		const list = find('.pg__menu .so-list-box__list')

		expect(document.activeElement).toBe(list)
		expect(list.matches(':focus-visible')).toBe(true)

		expect(getComputedStyle(list).outlineStyle).toBe('none')
		expectRingInsideHorizontally(menu, find('.pg__sidebar'), 'список меню')
	})
})
