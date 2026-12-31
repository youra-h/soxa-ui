import { describe, it, expect } from 'vitest'
import { ESLint } from 'eslint'
import { resolve } from 'node:path'
import { allowedSolidImports, solidMechanisms } from './solid-imports'

const eslint = new ESLint({ cwd: resolve(__dirname, '../../..') })

const RULE = 'no-restricted-imports'
const COMPONENT_TSX = 'packages/ui/solid/src/components/__fixture__/Fixture.tsx'
const COMPONENT_TS = 'packages/ui/solid/src/components/__fixture__/setup.component.ts'
const ADAPTER = 'packages/ui/solid/src/adapter/runtime/__fixture__.tsx'

async function ruleIds(code: string, filePath = COMPONENT_TSX): Promise<string[]> {
	const [result] = await eslint.lintText(code, { filePath })
	const ids = result.messages.map((message) => message.ruleId ?? 'fatal')

	expect(ids).not.toContain('fatal')

	return ids
}

describe('Solid component imports', () => {
	it.each(solidMechanisms)(
		'keeps $name from $module in the adapter',
		async ({ name, module }) => {
			const code = `import { ${name} as local } from '${module}'\nexport const x = local`

			expect(await ruleIds(code)).toContain(RULE)
			expect(await ruleIds(code, COMPONENT_TS)).toContain(RULE)
			expect(await ruleIds(code, ADAPTER)).not.toContain(RULE)
		},
	)

	it.each(allowedSolidImports)('allows %s', async (code) => {
		expect(await ruleIds(code)).not.toContain(RULE)
	})

	it.each(['solid-js', 'solid-js/store'])('rejects namespace imports from %s', async (module) => {
		expect(await ruleIds(`import * as Solid from '${module}'`)).toContain(RULE)
	})
})
