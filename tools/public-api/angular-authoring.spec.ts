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

it('generates Angular metadata in Node without a browser environment', () => {
	execFileSync(
		process.execPath,
		[
			'--input-type=module',
			'--eval',
			`
			import assert from 'node:assert/strict'
			import '@angular/compiler'
			import { generateAngularSurface } from '@soxa-ui/angular/authoring'
			import { ButtonDescriptor } from '@soxa-ui/setup'

			assert.equal(typeof document, 'undefined')
			const source = generateAngularSurface({
				name: 'node-button',
				descriptor: ButtonDescriptor(),
				manifestImport: './manifest.js',
			})
			assert.match(source, /class TNodeButtonSurface/)
			assert.match(source, /transform: booleanInput/)
			`,
		],
		{ cwd: import.meta.dirname, stdio: 'pipe', timeout: 15_000 },
	)
}, 20_000)
