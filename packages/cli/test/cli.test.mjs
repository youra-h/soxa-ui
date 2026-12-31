import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { catalog, frameworks, renderComponent } from '../templates.mjs'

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
	['vue', 'AppButton.vue', 'h(BaseButton, attrs,'],
	['react', 'AppButton.tsx', 'function AppButtonTemplate'],
	['solid', 'AppButton.tsx', 'function AppButtonTemplate'],
	['svelte', 'AppButton.svelte', '<BaseButton'],
	['angular', 'app-button.component.ts', '<button so-button type="button">'],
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
		assert.doesNotMatch(source, /\b(?:variant|view)\s*[:=]\s*['"]/)
		if (framework === 'angular') assert.match(source, /BaseButton as AppButtonComponent/)
	})
}

test('forwards bind:ref and the original Svelte export for components with a root', async (t) => {
	const { cwd, run, configure } = await fixture(t, 'svelte')
	await configure(config)

	for (const id of ['input', 'label', 'button', 'tabs-item']) {
		const result = run('add', id)
		assert.equal(result.status, 0, result.stderr)

		const name = catalog[id].name
		const source = await readFile(join(cwd, 'src/shared/ui', `App${name}.svelte`), 'utf8')
		assert.ok(source.includes(`export { Base${name} as App${name} }`), id)
		assert.match(source, /ref = \$bindable\(\), \.\.\.props/, id)
		assert.ok(source.includes(`<Base${name} {...props} bind:ref />`), id)
	}
})

test('keeps Svelte components without a root free of ref bindings', async () => {
	for (const id of ['drag-and-drop', 'locale-provider', 'virtual']) {
		const { contents } = await renderComponent(id, 'svelte', config)

		assert.doesNotMatch(contents, /\bref\b|\$bindable/, id)
		assert.match(contents, /\{\.\.\.props\}/, id)
	}
})

test('installs a configured Vue checkbox with a label and v-model', async (t) => {
	const { cwd, run, configure } = await fixture(t, 'vue')
	await configure(config)
	const result = run('add', 'checkbox')
	assert.equal(result.status, 0, result.stderr)
	const source = await readFile(join(cwd, 'src/shared/ui/AppCheckbox.vue'), 'utf8')
	assert.match(source, /CheckBox as BaseCheckbox, Label as BaseLabel/)
	assert.match(source, /defineModel<boolean>/)
	assert.match(source, /<BaseLabel :text="label">/)
	assert.match(run('add', 'check-box').stderr, /AppCheckbox\.vue already exists/)
})

for (const framework of frameworks) {
	test(`renders every ${framework} template under a unique filename`, async () => {
		const targets = new Set()
		for (const [id, { frameworks: adapters }] of Object.entries(catalog)) {
			if (!Object.hasOwn(adapters, framework)) continue
			const { filename, contents } = await renderComponent(id, framework, config)
			assert.ok(contents.includes(`@soxa-ui/${framework}`), id)
			assert.ok(contents.includes(adapters[framework].exportName), id)
			assert.doesNotMatch(contents, /\{(?:name|file|selector|import|label)\}/, id)
			assert.equal(targets.has(filename.toLowerCase()), false, filename)
			targets.add(filename.toLowerCase())
		}
		assert.ok(
			[...targets].some(
				(target) => target.startsWith('app-tabs.') || target.startsWith('apptabs.'),
			),
		)
	})
}

test('lists all catalog IDs or those of one adapter without requiring a project', async (t) => {
	const { cwd, run } = await fixture(t)
	await rm(join(cwd, 'package.json'))
	assert.deepEqual(run('list').stdout.trim().split(/\r?\n/), Object.keys(catalog))
	const vue = run('list', '--framework', 'vue')
	assert.equal(vue.status, 0)
	assert.ok(vue.stdout.split(/\r?\n/).includes('tabs-item'))
	assert.equal(vue.stdout.split(/\r?\n/).includes('item-row'), false)
	assert.match(run('list', '--framework', 'unknown').stderr, /Unsupported framework/)
})

test('creates a local export of a compound component', async (t) => {
	const { cwd, run, configure } = await fixture(t, 'vue')
	await configure(config)
	const result = run('add', 'tabs')
	assert.equal(result.status, 0, result.stderr)
	const source = await readFile(join(cwd, 'src/shared/ui/AppTabs.vue'), 'utf8')
	assert.match(source, /import \{ Tabs as BaseTabs \} from '@soxa-ui\/vue'/)
	assert.match(source, /export \{ BaseTabs as AppTabs \}/)
	assert.match(source, /h\(BaseTabs, attrs,/)
	assert.match(source, /Pick<InstanceType<typeof BaseTabs>, '\$props' \| '\$emit' \| '\$slots'>/)
	assert.match(source, /inheritAttrs: false/)
})

test('Angular keeps the native component available and names its separately installed parts', async (t) => {
	const { cwd, run } = await fixture(t, 'angular')
	const result = run('add', 'tabs')
	assert.equal(result.status, 0, result.stderr)
	assert.match(result.stdout, /Angular imports: tabs-content, tabs-item/)
	const source = await readFile(join(cwd, 'src/app/components/ui/tabs.component.ts'), 'utf8')
	assert.match(source, /SoxaTabs as TabsComponent/)
	assert.match(source, /<div so-tabs><ng-content \/><\/div>/)
})

test('includes adapter minimums for entries with and without a descriptor or Web Component', () => {
	assert.equal(catalog['locale-provider'].minAdapterVersion, '1.3.0')
	assert.equal(catalog['item-row'].minAdapterVersion, '1.3.0')
})

for (const [component, filename, older, minimum] of [
	['pin-input', 'PinInput.vue', '1.2.9', '1.3.0'],
	['slider', 'Slider.vue', '1.2.9', '1.3.0'],
	['button-group', 'ButtonGroup.vue', '1.4.0', '1.4.1'],
	['button-group-item', 'ButtonGroupItem.vue', '1.4.0', '1.4.1'],
	['menu-button', 'MenuButton.vue', '1.4.0', '1.4.1'],
	['slider-item', 'SliderItem.vue', '1.4.1', '1.4.2'],
]) {
	test(`checks the adapter for ${component} before writing to a path with a trailing separator`, async (t) => {
		assert.equal(catalog[component].minAdapterVersion, minimum)

		const { cwd, run, configure } = await fixture(t, 'vue')
		await configure({ componentsDir: 'src/ui/' })

		const installed = join(cwd, 'node_modules/@soxa-ui/vue')
		await mkdir(installed, { recursive: true })
		await writeFile(join(installed, 'index.js'), '')

		const install = (version) =>
			writeFile(
				join(installed, 'package.json'),
				JSON.stringify({ name: '@soxa-ui/vue', version, exports: './index.js' }),
			)

		await install(older)
		const rejected = run('add', component)

		assert.equal(rejected.status, 1)
		assert.ok(rejected.stderr.includes(`requires ^${minimum}`), rejected.stderr)
		assert.equal(existsSync(join(cwd, 'src')), false)

		await install(minimum)
		const added = run('add', component)

		assert.equal(added.status, 0, added.stderr)
		assert.equal(added.stderr, '')
		assert.ok(existsSync(join(cwd, 'src/ui', filename)))

		await install('1.10.0')
		await configure({ componentsDir: 'src/newer' })
		const newer = run('add', component)

		assert.equal(newer.status, 0, newer.stderr)
		assert.equal(newer.stderr, '')
		assert.ok(existsSync(join(cwd, 'src/newer', filename)))
	})

	test(`warns with the minimum for ${component} when the declared adapter is missing`, async (t) => {
		const { cwd, run } = await fixture(t, 'vue')

		const result = run('add', component)

		assert.equal(result.status, 0, result.stderr)
		assert.match(result.stderr, /Could not verify @soxa-ui\/vue/)
		assert.ok(result.stderr.includes(`satisfies ^${minimum}`), result.stderr)
		assert.ok(existsSync(join(cwd, 'src/components/ui', filename)))
	})
}

test('uses the Web Components entry that exports the requested part', async (t) => {
	const { cwd, run, configure } = await fixture(t, 'webc')
	await configure(config)
	const result = run('add', 'tabs-item')
	assert.equal(result.status, 0, result.stderr)
	const source = await readFile(join(cwd, 'src/shared/ui/app-tabs-item.ts'), 'utf8')
	assert.match(
		source,
		/import \{ TTabsItemElement as BaseTabsItem, type TTabsItemElementProps \} from '@soxa-ui\/webc\/tabs'/,
	)
	assert.match(source, /configure\?: \(element: TTabsItemElementProps\) => void/)
	assert.match(source, /\.\.\.children: \(Node \| string\)\[\]/)
	assert.match(source, /export \{ BaseTabsItem as AppTabsItemElement \}/)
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
	assert.match(run('add', 'item-row', '--framework', 'react').stderr, /available for angular/)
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

test('standalone action components are not Angular parts of Button or Menu', async (t) => {
	const { run } = await fixture(t, 'angular')
	const button = run('add', 'button')
	const menu = run('add', 'menu')
	assert.equal(button.status, 0, button.stderr)
	assert.equal(menu.status, 0, menu.stderr)
	assert.doesNotMatch(button.stdout, /button-group/)
	const group = run('add', 'button-group')
	assert.equal(group.status, 0, group.stderr)
	assert.match(group.stdout, /button-group-item/)
	assert.doesNotMatch(menu.stdout, /menu-button/)
	assert.match(menu.stdout, /menu-item/)
})
