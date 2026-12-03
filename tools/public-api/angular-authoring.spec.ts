import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { it } from 'vitest'

it('built Angular authoring uses public slot directives, updates and events', () => {
	execFileSync(
		process.execPath,
		[fileURLToPath(new URL('./angular-authoring.mjs', import.meta.url))],
		{
			stdio: 'pipe',
			timeout: 30_000,
		},
	)
}, 35_000)
