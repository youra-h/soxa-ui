import { beforeAll, describe, expect, it } from 'vitest'
import { resolve } from 'node:path'
import { build } from 'vite'
import { variants as oren } from '../../oren/setup/variants'
import { variants as burg } from '../../burg/setup/variants'
import { inspectThemes, reportOf, type TThemeReport } from './themes'

const catalogues: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>> = {
	'@soxa-ui/theme-oren': oren,
	'@soxa-ui/theme-burg': burg,
}

type TModifier = { selector: string; component: string; value: string }
let reports: TThemeReport<TModifier[]>[]
beforeAll(async () => {
	reports = await inspectThemes((css) =>
		[...css.matchAll(/\.(so-([a-z0-9-]+))--variant-([a-z0-9-]+)/g)].map(
			([selector, , component, value]) => ({ selector, component, value }),
		),
	)
})

describe.each(['oren', 'burg'])('%s variant catalogue', (theme) => {
	it('declares every color modifier used by its CSS, including collection items', () => {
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

	it('ships the catalogue separately from the runtime setup import graph', async () => {
		const root = resolve(import.meta.dirname, '../../' + theme)
		const result = await build({
			root,
			configFile: resolve(root, 'vite.setup.config.ts'),
			logLevel: 'silent',
			build: { write: false },
		})
		const chunks = [result].flat().flatMap((output) => {
			if (!('output' in output)) throw new Error('Expected a one-off theme build')
			return output.output.filter((chunk) => chunk.type === 'chunk')
		})
		expect(chunks.find((chunk) => chunk.fileName === 'variants.js')?.exports).toContain(
			'variants',
		)
		expect(chunks.find((chunk) => chunk.fileName === 'views.js')?.exports).toContain('views')
		const setup = chunks.find((chunk) => chunk.fileName === 'index.js')
		if (!setup) throw new Error('Missing theme setup entry')
		const pending = [setup]
		const visited = new Set<string>()
		while (pending.length) {
			const chunk = pending.pop()
			if (!chunk || visited.has(chunk.fileName)) continue
			visited.add(chunk.fileName)
			expect(
				chunk.moduleIds.some((id) => /[/\\]setup[/\\](?:variants|views)\.ts$/.test(id)),
			).toBe(false)
			for (const name of [...chunk.imports, ...chunk.dynamicImports]) {
				const dependency = chunks.find((chunk) => chunk.fileName === name)
				if (dependency) pending.push(dependency)
			}
		}
	})
})
