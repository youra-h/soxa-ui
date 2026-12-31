import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import ts from 'typescript'
import inventory from '../public-api/exports.json'
import { filesIn, root } from './discover'
import type { TApi, TComponent, TFramework, TManifest } from './types'

type TRegistration = { selector: string; localDirectory?: string }

/** Parts may be registered by their owner. Read each registration once without executing DOM code. */
export function registrations() {
	const result = new Map<string, TRegistration>()
	const directory = resolve(root, 'packages/ui/webc/src')

	for (const file of filesIn(directory).filter((file) => file.endsWith('.element.ts'))) {
		const source = ts.createSourceFile(
			file,
			readFileSync(file, 'utf8'),
			ts.ScriptTarget.Latest,
			true,
		)

		function visit(node: ts.Node) {
			if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
				const helper = node.expression.text
				const [name, ctor, tag] = node.arguments

				if (
					(helper === 'defineElement' || helper === 'defineAutonomousElement') &&
					name &&
					ts.isStringLiteral(name) &&
					ctor &&
					ts.isIdentifier(ctor)
				) {
					if (result.has(ctor.text))
						throw new Error('Duplicate registration: ' + ctor.text)
					if (tag && !ts.isStringLiteral(tag))
						throw new Error('Dynamic element tag: ' + ctor.text)

					result.set(ctor.text, {
						selector: tag ? `${tag.text}[is="${name.text}"]` : name.text,
						// Schema 1 originally exposed only local defineElement calls on descriptors.
						localDirectory: helper === 'defineElement' ? dirname(file) : undefined,
					})
				}
			}

			ts.forEachChild(node, visit)
		}

		visit(source)
	}

	return result
}

/** Keep public entry points separate from the descriptor list used for contract lookups. */
export function adapterMetadata(
	components: TComponent[],
	manifests: TManifest[],
	exports: Map<TFramework, Set<string>>,
	elements: Map<string, TRegistration>,
	localeSelector: string,
): TApi['adapterMetadata'] {
	const adapterOnly = [
		{
			id: 'locale-provider',
			name: 'LocaleProvider',
			frameworks: {
				vue: { exportName: 'LocaleProvider' },
				react: { exportName: 'LocaleProvider' },
				angular: { exportName: 'LocaleProviderDirective', selector: localeSelector },
				solid: { exportName: 'LocaleProvider' },
				svelte: { exportName: 'LocaleProvider' },
				webc: { exportName: 'TLocaleProviderElement' },
			},
		},
	]
	const entries = [...components, ...adapterOnly]
	const componentExports = {} as Record<TFramework, string[]>

	for (const [framework, actual] of exports) {
		const names = inventory[framework].values
			.filter((name) =>
				framework === 'angular'
					? /^T\w+Component$/.test(name) || name === 'LocaleProviderDirective'
					: framework === 'webc'
						? /^T\w+Element$/.test(name)
						: /^[A-Z]/.test(name),
			)
			.sort()
		const covered = entries
			.flatMap((entry) => entry.frameworks[framework]?.exportName ?? [])
			.sort()

		if (
			names.some((name) => !actual.has(name)) ||
			JSON.stringify(names) !== JSON.stringify(covered)
		)
			throw new Error('Incomplete component exports: ' + framework)

		componentExports[framework] = names
	}

	const angularOwners: Record<string, string> = {}
	const byDirectory = new Map(manifests.map(({ file, id }) => [dirname(file), id]))
	const angularIds = new Set(components.filter((c) => c.frameworks.angular).map((c) => c.id))

	for (const { file, id } of manifests) {
		const owner = byDirectory.get(dirname(dirname(file)))
		if (!owner || !angularIds.has(id)) continue
		if (!angularIds.has(owner)) throw new Error('Missing Angular owner: ' + owner)

		angularOwners[id] = owner
	}

	const webc: TApi['adapterMetadata']['webc'] = {}
	const paths: [string, { values: string[]; types: string[] }][] = Object.entries(
		inventory.webc.subpaths,
	)

	for (const name of componentExports.webc) {
		const matches = paths.filter(([, entry]) => entry.values.includes(name))
		const selector = elements.get(name)?.selector
		if (!selector || matches.length !== 1) throw new Error('Invalid public element: ' + name)

		const [path, entry] = matches[0]
		const typeName = name + 'Props'
		webc[name] = {
			selector,
			subpath: path.slice(1),
			...(entry.types.includes(typeName) ? { typeName } : {}),
		}
	}

	return { adapterOnly, componentExports, angularOwners, webc }
}
