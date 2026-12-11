import { expect, it, onTestFinished } from 'vitest'
import { h, nextTick, ref } from 'vue'
import { Drawer } from '@soxa-ui/vue'
import { find } from './colors'
import { reducedMotion } from './media'
import { render } from './render'
import { expectHidesWhenFaded, settled, whileLeaving } from './transitions'

import '@soxa-ui/theme-burg'

const mountDrawer = async (theme: string) => {
	const root = document.documentElement
	const previousTheme = root.getAttribute('data-so-theme')
	root.setAttribute('data-so-theme', theme)
	onTestFinished(() => {
		if (previousTheme === null) root.removeAttribute('data-so-theme')
		else root.setAttribute('data-so-theme', previousTheme)
	})

	const visible = ref(false)
	render({
		render: () =>
			h(
				Drawer,
				{
					visible: visible.value,
					placement: 'end',
					'onUpdate:visible': (value: boolean) => {
						visible.value = value
					},
				},
				{ title: () => 'Filters', default: () => 'Drawer content' },
			),
	})

	visible.value = true
	await nextTick()
	const panel = find('.so-drawer', document.body)
	const backdrop = find('.so-backdrop:has(+ .so-drawer)', document.body)
	await Promise.all([settled(panel), settled(backdrop)])

	return {
		panel,
		backdrop,
		close: async () => {
			find('.so-drawer__close', panel).click()
			await nextTick()
		},
	}
}

it.each(['burg', 'burg-dark'])('slides out smoothly with its backdrop in %s', async (theme) => {
	const { panel, backdrop, close } = await mountDrawer(theme)
	const { left, width } = panel.getBoundingClientRect()
	const travel: number[] = []

	const closed = Promise.resolve().then(close)
	const [veil, leaving] = await Promise.all([
		whileLeaving(
			backdrop,
			() => closed,
			() => {
				expect(Number(getComputedStyle(backdrop).opacity)).toBeGreaterThan(0)
			},
		),
		whileLeaving(
			panel,
			() => closed,
			() => {
				travel.push((panel.getBoundingClientRect().left - left) / width)
				expect(Number(getComputedStyle(panel).opacity)).toBeCloseTo(1)
			},
		),
	])

	expect(travel[1], 'the panel starts moving gently').toBeLessThan(0.25)
	expect(travel[2], 'the panel moves away from its edge').toBeGreaterThan(0.3)
	expect(travel[3]).toBeGreaterThan(travel[2])
	const duration = leaving.get('display')?.effect?.getTiming().duration
	expect(duration).toBeGreaterThan(160)
	expect(leaving.get('translate')?.effect?.getTiming().duration).toBe(duration)
	expect(veil.get('display')?.effect?.getTiming().duration).toBe(duration)
	expectHidesWhenFaded(veil)
})

it('fades out in place in Burg with reduced motion', async () => {
	await reducedMotion('reduce')
	onTestFinished(() => reducedMotion('no-preference'))
	const { panel, close } = await mountDrawer('burg')
	const { left, top } = panel.getBoundingClientRect()
	const opacities: number[] = []
	const leaving = await whileLeaving(panel, close, () => {
		const box = panel.getBoundingClientRect()
		expect(box.left).toBeCloseTo(left)
		expect(box.top).toBeCloseTo(top)
		opacities.push(Number(getComputedStyle(panel).opacity))
	})

	expect(leaving.has('translate')).toBe(false)
	expectHidesWhenFaded(leaving)
	expect(opacities[3]).toBeLessThan(opacities[1])
})
