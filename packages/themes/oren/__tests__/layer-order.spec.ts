import { readFileSync } from 'node:fs'
import { expect, it, vi } from 'vitest'

import { splitSheet } from '../../build/layers'

vi.mock('node:fs', async (load) => ({
	...(await load<typeof import('node:fs')>()),
	readFileSync: vi.fn(),
}))

it('reads the new Theme Base order on the next build in the same process', () => {
	const first =
		'@layer properties,base,components,utilities,components.so.button,components.so.icon;'
	const second =
		'@layer properties,base,components,utilities,components.so.icon,components.so.button;'
	const readBase = vi.mocked(readFileSync)

	readBase.mockReturnValueOnce(first).mockReturnValueOnce(second)

	const css = '@layer components.so.button { .so-button { color: red } }'
	const initial = splitSheet(css, 'oren')
	const rebuilt = splitSheet(css, 'oren')

	expect(initial.common.startsWith(first)).toBe(true)
	expect(rebuilt.common.startsWith(second)).toBe(true)
	expect(rebuilt.whole.startsWith(second)).toBe(true)
	expect(readBase).toHaveBeenCalledTimes(2)
})
