import { describe, it, expect } from 'vitest'
import { ESLint } from 'eslint'
import { resolve } from 'node:path'

const eslint = new ESLint({ cwd: resolve(__dirname, '../../..') })

describe('CLI JavaScript modules', () => {
	it.each(['packages/cli/compatibility.mjs', 'packages/cli/test/cli.test.mjs'])(
		'rejects reserved names in %s',
		async (filePath) => {
			const code = 'export const collection = 1\nexport const _collection = 2'

			const [result] = await eslint.lintText(code, { filePath })

			expect(result.messages).toMatchObject([
				{ ruleId: 'id-denylist', line: 1, severity: 2 },
				{ ruleId: 'id-denylist', line: 2, severity: 2 },
			])
		},
	)

	it('allows reading an external property and using a compound name', async () => {
		const code = 'export const collectionAdapter = source => source.collection'

		const [result] = await eslint.lintText(code, { filePath: 'packages/cli/compatibility.mjs' })

		expect(result.messages).toEqual([])
	})

	it('keeps the TypeScript-only Soxa checks out of JavaScript', async () => {
		const config = await eslint.calculateConfigForFile('packages/cli/compatibility.mjs')

		expect(config.rules).not.toHaveProperty('soxa/no-explicit-any')
		expect(config.rules).not.toHaveProperty('@typescript-eslint/no-non-null-assertion')
		expect(config.rules).not.toHaveProperty('@typescript-eslint/consistent-type-assertions')
		expect(config.rules).not.toHaveProperty('no-restricted-syntax')
	})

	it('ignores built modules', async () => {
		expect(await eslint.isPathIgnored('packages/cli/dist/cli.mjs')).toBe(true)
	})

	it('keeps unrelated JavaScript tools outside the naming rule', async () => {
		const [result] = await eslint.lintText('export const collection = 1', {
			filePath: 'tools/agent-flow/cli.mjs',
		})

		expect(result.messages).toEqual([])
	})
})
