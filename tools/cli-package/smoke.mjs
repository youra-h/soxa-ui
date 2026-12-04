import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const pkg = fileURLToPath(new URL('../../packages/cli/', import.meta.url))
const { name, version } = JSON.parse(await readFile(join(pkg, 'package.json'), 'utf8'))
const [mode, ...rest] = process.argv.slice(2)
if ((mode !== undefined && mode !== '--registry') || rest.length) {
	throw new Error('Usage: npm run check:cli-package -- [--registry]')
}
const npmCli = process.env.npm_execpath
if (!npmCli) throw new Error('Run this check through npm run check:cli-package.')

const cwd = await mkdtemp(join(tmpdir(), 'soxa-cli-package-'))
try {
	const npm = (...args) =>
		execFileSync(process.execPath, [npmCli, '--cache', join(cwd, 'cache'), ...args], {
			cwd,
			encoding: 'utf8',
		}).trim()
	const [tarball] = JSON.parse(
		npm('pack', mode === '--registry' ? `${name}@${version}` : pkg, '--json'),
	)
	assert.equal(tarball.name, name)
	assert.equal(tarball.version, version)
	assert.equal(
		tarball.files.some(({ path }) => path.startsWith('test/')),
		false,
	)

	// Install the exact tarball without installing the adapter. The CLI only
	// reads adapter declarations when choosing a template.
	const cli = (...args) =>
		npm(
			'exec',
			'--offline',
			'--yes',
			'--package',
			`./${tarball.filename}`,
			'--',
			'soxa',
			...args,
		)
	assert.equal(cli('--version'), version)
	await writeFile(
		join(cwd, 'package.json'),
		JSON.stringify({ dependencies: { '@soxa-ui/vue': '*' } }),
	)
	await writeFile(
		join(cwd, 'soxa.json'),
		JSON.stringify({
			componentsDir: 'components/ui',
			componentPrefix: 'App',
			importPrefix: 'Base',
		}),
	)
	assert.match(cli('add', 'button'), /AppButton\.vue/)
	assert.match(cli('add', 'checkbox'), /AppCheckbox\.vue/)
	assert.ok(cli('list', '--framework', 'vue').split(/\r?\n/).includes('tabs-item'))
	assert.match(cli('add', 'tabs'), /AppTabs\.vue/)
	assert.match(cli('add', 'tabs-item'), /AppTabsItem\.vue/)
	assert.match(await readFile(join(cwd, 'components/ui/AppButton.vue'), 'utf8'), / as BaseButton/)
	assert.match(
		await readFile(join(cwd, 'components/ui/AppCheckbox.vue'), 'utf8'),
		/ as BaseCheckbox/,
	)
	assert.match(
		await readFile(join(cwd, 'components/ui/AppTabsItem.vue'), 'utf8'),
		/ as AppTabsItem/,
	)
	console.log(
		`${name}@${version}: installed tarball, listed the catalog and generated Vue components.`,
	)
} finally {
	await rm(cwd, { force: true, recursive: true })
}
