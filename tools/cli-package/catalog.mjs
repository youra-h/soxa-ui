import { readFile, writeFile } from 'node:fs/promises'

const root = new URL('../../', import.meta.url)
const readJson = async (path) => JSON.parse(await readFile(new URL(path, root), 'utf8'))
const output = new URL('packages/cli/catalog.json', root)
const args = process.argv.slice(2)
const checking = args[0] === '--check'
if (args.length > Number(checking)) {
	throw new Error('Usage: npm run generate:cli -- [--check]')
}

const [api, publicApi] = await Promise.all([
	readJson('docs/api/generated/contract.json'),
	readJson('tools/public-api/exports.json'),
])
// LocaleProvider belongs to the adapter context and has no component descriptor.
const localeProvider = {
	id: 'locale-provider',
	name: 'LocaleProvider',
	frameworks: {
		vue: { exportName: 'LocaleProvider' },
		react: { exportName: 'LocaleProvider' },
		angular: { exportName: 'LocaleProviderDirective', selector: '[so-locale-provider]' },
		solid: { exportName: 'LocaleProvider' },
		svelte: { exportName: 'LocaleProvider' },
		webc: { exportName: 'TLocaleProviderElement', selector: 'so-locale-provider' },
	},
}

const webcPaths = new Map(
	Object.entries(publicApi.webc.subpaths).flatMap(([path, { values }]) =>
		values.map((name) => [name, path.slice(1)]),
	),
)

const catalog = Object.fromEntries(
	[...api.components, localeProvider]
		.sort((a, b) => a.id.localeCompare(b.id, 'en'))
		.map(({ id, name, frameworks }) => {
			const webc = frameworks.webc
			const subpath = webc && webcPaths.get(webc.exportName)
			return [
				id,
				{
					name,
					frameworks: subpath
						? { ...frameworks, webc: { ...webc, subpath } }
						: frameworks,
				},
			]
		}),
)

for (const [framework, { values }] of Object.entries(publicApi)) {
	const catalogExports = Object.values(catalog).flatMap(
		(component) => component.frameworks[framework]?.exportName ?? [],
	)
	const componentExports = values.filter((name) =>
		framework === 'angular'
			? /^T\w+Component$/.test(name) || name === 'LocaleProviderDirective'
			: framework === 'webc'
				? /^T\w+Element$/.test(name)
				: /^[A-Z]/.test(name),
	)
	if (JSON.stringify(catalogExports.sort()) !== JSON.stringify(componentExports.sort())) {
		throw new Error(
			`The CLI catalog does not cover the public ${framework} component exports. Regenerate the API metadata first.`,
		)
	}
}

const content = JSON.stringify(catalog, null, 2) + '\n'
if (checking) {
	const current = await readFile(output, 'utf8').catch((error) => {
		if (error.code === 'ENOENT') return ''
		throw error
	})
	if (current.replace(/\r\n/g, '\n') !== content) {
		throw new Error(
			'The CLI catalog has drifted. Run npm run generate:cli and commit the catalog.',
		)
	}
} else {
	await writeFile(output, content)
}

console.log(`${Object.keys(catalog).length} CLI components ${checking ? 'checked' : 'generated'}.`)
