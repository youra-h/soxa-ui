import { beforeAll, describe, expect, it } from 'vitest'
import { views as oren } from '../../oren/setup/views'
import { views as burg } from '../../burg/setup/views'
import { inspectThemes, reportOf, type TThemeReport } from './themes'

const catalogues: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>> = {
	'@soxa-ui/theme-oren': oren,
	'@soxa-ui/theme-burg': burg,
}

type TModifier = { selector: string; component: string; value: string }
let reports: TThemeReport<TModifier[]>[]
beforeAll(async () => {
	reports = await inspectThemes((css) =>
		[...css.matchAll(/\.(so-([a-z0-9-]+))--view-([a-z0-9-]+)/g)].map(
			([selector, , component, value]) => ({ selector, component, value }),
		),
	)
})

describe.each(['oren', 'burg'])('%s view catalogue', (theme) => {
	it('declares every view modifier used by its CSS, including collection items', () => {
		const catalogue = catalogues['@soxa-ui/theme-' + theme]
		const used = reportOf(reports, '@soxa-ui/theme-' + theme)
		expect(used.length).toBeGreaterThan(0)
		const undeclared = used.filter(({ component, value }) => {
			const owner = Object.keys(catalogue)
				.sort((a, b) => b.length - a.length)
				.find((id) => component === id || component.startsWith(id + '-'))
			return !owner || !catalogue[owner].includes(value)
		})
		expect(undeclared).toEqual([])
	})
})
