import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const cli = fileURLToPath(new URL('../cli.mjs', import.meta.url))
const config = { componentsDir: 'src\\shared/ui', componentPrefix: 'App', importPrefix: 'Base' }

async function fixture(t, ...frameworks) {
	const cwd = await mkdtemp(join(tmpdir(), 'soxa-cli-test-'))
	t.after(() => rm(cwd, { force: true, recursive: true }))
	const manifest = {
		dependencies: Object.fromEntries(frameworks.map((name) => [`@soxa-ui/${name}`, '*'])),
	}
	await writeFile(join(cwd, 'package.json'), JSON.stringify(manifest))
	return {
		cwd,
		run: (...args) => spawnSync(process.execPath, [cli, ...args], { cwd, encoding: 'utf8' }),
		configure: (value) => writeFile(join(cwd, 'soxa.json'), JSON.stringify(value)),
	}
}

for (const [framework, filename, identifier] of [
	['vue', 'AppButton.vue', '<BaseButton'],
	['react', 'AppButton.tsx', 'function AppButton'],
	['solid', 'AppButton.tsx', 'function AppButton'],
	['svelte', 'AppButton.svelte', '<BaseButton'],
	['angular', 'app-button.component.ts', "selector: 'app-button'"],
	['webc', 'app-button.ts', 'function createAppButton'],
]) {
	test(`generates a configured ${framework} button`, async (t) => {
		const { cwd, run, configure } = await fixture(t, framework)
		await configure(config)

		const result = run('add', 'button')
		assert.equal(result.status, 0, result.stderr)
		const source = await readFile(join(cwd, 'src/shared/ui', filename), 'utf8')
		assert.ok(source.includes(identifier))
		assert.match(source, / as BaseButton/)
		assert.ok(source.includes(`@soxa-ui/${framework}`))
		assert.doesNotMatch(source, /\{(?:name|file|selector|import)\}/)
		if (framework === 'angular') assert.match(source, /export class AppButtonComponent/)
	})
}

test('installs a configured Vue checkbox with a label and v-model', async (t) => {
	const { cwd, run, configure } = await fixture(t, 'vue')
	await configure(config)
	const result = run('add', 'checkbox')
	assert.equal(result.status, 0, result.stderr)
	const source = await readFile(join(cwd, 'src/shared/ui/AppCheckbox.vue'), 'utf8')
	assert.match(source, /CheckBox as BaseCheckbox, Label as BaseLabel/)
	assert.match(source, /defineModel<boolean>/)
	assert.match(source, /<BaseLabel :text="label">/)
})

test('preserves the default Angular path and uses the configured default Vue alias', async (t) => {
	const angular = await fixture(t, 'angular')
	const result = angular.run('add', 'button')
	assert.equal(result.status, 0, result.stderr)
	assert.ok(existsSync(join(angular.cwd, 'src/app/components/ui/button.component.ts')))
	const vue = await fixture(t, 'vue')
	assert.equal(vue.run('add', 'button').status, 0)
	assert.match(
		await readFile(join(vue.cwd, 'src/components/ui/Button.vue'), 'utf8'),
		/SoxaButton/,
	)
})

test('keeps edits on repeated add', async (t) => {
	const { cwd, run } = await fixture(t, 'vue')
	assert.equal(run('add', 'button').status, 0)
	const file = join(cwd, 'src/components/ui/Button.vue')
	await writeFile(file, '<template>My edit</template>')
	const repeated = run('add', 'button')
	assert.equal(repeated.status, 1)
	assert.match(repeated.stderr, /Your file was kept/)
	assert.equal(await readFile(file, 'utf8'), '<template>My edit</template>')
})

test('requires a choice for multiple adapters and checks template availability', async (t) => {
	const { cwd, run } = await fixture(t, 'vue', 'react')
	assert.match(run('add', 'button').stderr, /multiple Soxa adapters/)
	assert.match(run('add', 'button', '--framework', 'solid').stderr, /Declare @soxa-ui\/solid/)
	assert.match(run('add', 'checkbox', '--framework', 'react').stderr, /available for vue/)
	assert.equal(existsSync(join(cwd, 'src')), false)
	assert.equal(run('add', 'checkbox', '--framework', 'vue').status, 0)
})

test('reports malformed configs and refuses an unsafe or misspelled setting', async (t) => {
	const { cwd, run, configure } = await fixture(t, 'vue')
	for (const [value, message] of [
		[{ componentsDir: '../outside' }, /componentsDir/],
		[{ componentsDir: 'C:\\outside' }, /componentsDir/],
		[{ componentsDir: '/outside' }, /componentsDir/],
		[{ componentPrefix: '<App>' }, /componentPrefix/],
		[{ importPrefix: '' }, /importPrefix/],
		[{ componentPrefix: 'Soxa' }, /must be different/],
		[{ componentPrefx: 'App' }, /Unknown option/],
	]) {
		await configure(value)
		const result = run('add', 'button')
		assert.equal(result.status, 1)
		assert.match(result.stderr, message)
	}
	await writeFile(join(cwd, 'soxa.json'), '{')
	assert.match(run('add', 'button').stderr, /invalid JSON/)
	assert.equal(existsSync(join(cwd, 'src')), false)
})

test('does not follow a linked component directory', async (t) => {
	const { cwd, run, configure } = await fixture(t, 'vue')
	const outside = await fixture(t)
	await symlink(outside.cwd, join(cwd, 'components'), 'junction')
	await configure({ componentsDir: 'components/nested' })
	const result = run('add', 'button')
	assert.equal(result.status, 1)
	assert.match(result.stderr, /must be a real directory/)
	assert.equal(existsSync(join(outside.cwd, 'nested')), false)
})
