import { afterEach, beforeEach, expect, it } from 'vitest'
import type { IPreviewHandle } from '@soxa-ui/playground-shared'
import { loadHost } from '../src/hosts'
import { opacity, settled } from './colors'
import burgCss from '../../../themes/burg/dist/index.css?inline'
import orenCss from '../../../themes/oren/dist/index.css?inline'

const adapters = ['vue', 'react', 'solid', 'svelte', 'angular', 'webc'] as const
const anchored = ['menu', 'popover', 'tooltip', 'select', 'date-picker'] as const
const families = ['oren', 'burg'] as const
const cssByFamily = { oren: orenCss, burg: burgCss }
const cases = adapters.flatMap((adapter) =>
	families.flatMap((family) =>
		anchored.map((component) => [adapter, family, component] as const),
	),
)

let previousTheme: string | undefined
let previousMotion: string | undefined
let scope: HTMLDivElement
let handle: IPreviewHandle | undefined
let sheets: HTMLStyleElement[]

beforeEach(() => {
	const { dataset } = document.documentElement
	previousTheme = dataset.soTheme
	previousMotion = dataset.soMotion
	dataset.soMotion = 'reduce'

	scope = document.createElement('div')
	document.body.append(scope)
	sheets = []
})

afterEach(() => {
	handle?.unmount()
	handle = undefined
	scope.remove()

	for (const sheet of sheets) sheet.remove()

	const { dataset } = document.documentElement
	if (previousTheme === undefined) delete dataset.soTheme
	else dataset.soTheme = previousTheme
	if (previousMotion === undefined) delete dataset.soMotion
	else dataset.soMotion = previousMotion
})

/** Enables both complete themes with the inner theme's stylesheet first. */
function loadThemes(family: (typeof families)[number]) {
	const otherFamily = family === 'oren' ? 'burg' : 'oren'

	for (const name of [family, otherFamily] as const) {
		const sheet = document.createElement('style')
		sheet.textContent = cssByFamily[name]
		document.head.append(sheet)
		sheets.push(sheet)
	}

	document.documentElement.dataset.soTheme = family

	return otherFamily
}

/** Chooses the visible panel because some adapters also mount hidden submenu panels. */
function openPanel(component: string): HTMLElement | undefined {
	return [...document.querySelectorAll<HTMLElement>(`.so-${component}__panel`)].find(
		(panel) => getComputedStyle(panel).display !== 'none',
	)
}

/** The portal root and the local theme agree on tokens. Its own appearance stays intact. */
function appearance(panel: Element) {
	const style = getComputedStyle(panel)

	return {
		background: style.backgroundColor,
		border: style.borderTopWidth,
		borderColor: style.borderTopColor,
		color: style.color,
		scheme: style.colorScheme,
		radius: style.borderTopLeftRadius,
		shadow: style.boxShadow,
		surface: style.getPropertyValue('--so-component-surface'),
	}
}

it.each(cases)(
	'%s applies %s to a portaled %s inside the other document theme',
	async (adapter, family, component) => {
		const other = loadThemes(family)
		scope.dataset.soTheme = family

		const host = await loadHost(adapter)
		handle = host.mount(scope, { component, props: { open: true } })

		await expect.poll(() => openPanel(component)?.dataset.soTheme).toBe(family)
		const panel = openPanel(component)
		if (!panel) throw new Error('Missing open anchored panel')

		expect(scope.contains(panel)).toBe(false)
		const original = appearance(panel)
		expect(original.surface.trim()).not.toBe('')
		if (component !== 'tooltip') expect(opacity(original.background)).toBe(1)

		document.documentElement.dataset.soTheme = other
		await expect.poll(() => appearance(panel)).toEqual(original)

		scope.dataset.soTheme = `${family}-dark`
		await expect.poll(() => panel.dataset.soTheme).toBe(`${family}-dark`)
		await expect.poll(() => appearance(panel).surface).toBe(appearance(scope).surface)
		expect(appearance(panel).surface).not.toBe(original.surface)

		scope.dataset.soTheme = other
		await expect.poll(() => panel.dataset.soTheme).toBe(other)
		await expect.poll(() => appearance(panel).surface).toBe(appearance(scope).surface)

		handle.update({ open: false })
		await expect.poll(() => openPanel(component)).toBeUndefined()
	},
	30000,
)

it.each(adapters.flatMap((adapter) => families.map((family) => [adapter, family] as const)))(
	'%s applies %s to a Dialog at an explicit portal target',
	async (adapter, family) => {
		const other = loadThemes(family)
		const mount = document.createElement('div')
		const target = document.createElement('div')
		target.id = 'mixed-theme-dialog-target'
		target.dataset.soTheme = family
		scope.append(mount, target)

		const host = await loadHost(adapter)
		handle = host.mount(mount, {
			component: 'dialog',
			props: { visible: true, target: '#mixed-theme-dialog-target' },
		})

		const dialog = () => target.querySelector('.so-dialog')
		await expect.poll(dialog).not.toBeNull()
		const panel = dialog()
		if (!panel) throw new Error('Missing dialog in portal target')

		const backdrop = target.querySelector('.so-backdrop:has(+ .so-dialog)')
		if (!backdrop) throw new Error('Missing backdrop in portal target')

		await settled(backdrop)
		expect(Number(getComputedStyle(backdrop).opacity)).toBeGreaterThan(0)
		const originalBackdropOpacity = getComputedStyle(backdrop).opacity
		expect(backdrop.getBoundingClientRect().width).toBeGreaterThan(0)
		const originalBackdropColor = getComputedStyle(backdrop).backgroundColor
		expect(opacity(originalBackdropColor)).toBeGreaterThan(0)

		const original = appearance(panel)
		expect(opacity(original.background)).toBe(1)

		document.documentElement.dataset.soTheme = other
		await expect.poll(() => appearance(panel)).toEqual(original)

		await expect
			.poll(() => getComputedStyle(backdrop).backgroundColor)
			.toBe(originalBackdropColor)
		await expect.poll(() => getComputedStyle(backdrop).opacity).toBe(originalBackdropOpacity)

		target.dataset.soTheme = `${family}-dark`
		await expect.poll(() => appearance(panel).surface).toBe(appearance(target).surface)
		expect(appearance(panel).surface).not.toBe(original.surface)
	},
	30000,
)
