import { expect, it, onTestFinished } from 'vitest'
import { expectHidesWhenFaded, settled, whileLeaving } from './transitions'
import '@soxa-ui/theme-burg'

const panels = ['so-alert-dialog', 'so-dialog', 'so-date-picker__panel', 'so-popover__panel']

// Exercise the compiled cascade directly. A minified transition shorthand can
// reset transition-behavior even when the source declarations look correct.
it.each(panels)('keeps %s visible until its Burg fade finishes', async (name) => {
	const scope = document.createElement('div')
	scope.dataset.soTheme = 'burg'

	const panel = document.createElement('div')
	panel.className = name
	panel.dataset.open = 'true'
	scope.append(panel)
	document.body.append(scope)
	onTestFinished(() => scope.remove())

	await settled(panel)

	const opacities: number[] = []
	const leaving = await whileLeaving(
		panel,
		async () => {
			panel.dataset.open = 'false'
			panel.style.display = 'none'
		},
		() => {
			opacities.push(Number(getComputedStyle(panel).opacity))
		},
	)

	expectHidesWhenFaded(leaving)
	expect(opacities[3]).toBeLessThan(opacities[1])
})
