import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { readJson } from './config.mjs'

/** Checks a stable installed version against the template's caret range. */
export function satisfiesAdapterVersion(installed, minimum) {
	const match = /^(\d+)\.(\d+)\.(\d+)(?:\+[\w.-]+)?$/.exec(installed)
	if (!match) return false

	const [major, minor, patch] = minimum.split('.').map(Number)
	const [installedMajor, installedMinor, installedPatch] = match.slice(1).map(Number)

	if (installedMajor !== major) return false

	// Below 1.0, a caret locks the minor too, and ^0.0.x locks the patch.
	if (installedMinor !== minor) return major > 0 && installedMinor > minor
	if (major === 0 && minor === 0) return installedPatch === patch

	return installedPatch >= patch
}

export async function checkAdapterVersion(framework, minimum) {
	const name = `@soxa-ui/${framework}`
	const require = createRequire(resolve('package.json'))
	let entry
	try {
		entry = require.resolve(name)
	} catch (error) {
		if (!['MODULE_NOT_FOUND', 'ERR_PACKAGE_PATH_NOT_EXPORTED'].includes(error.code)) throw error
		console.warn(
			`Could not verify ${name}. Install it and check that it satisfies ^${minimum}.`,
		)
		return
	}

	let directory = dirname(entry)
	for (;;) {
		const manifest = await readJson(resolve(directory, 'package.json'), null)
		if (manifest?.name === name) {
			if (satisfiesAdapterVersion(manifest.version, minimum)) return

			throw new Error(
				`${name}@${manifest.version} is installed. This CLI requires ^${minimum}.`,
			)
		}

		const parent = dirname(directory)
		if (directory === parent)
			throw new Error(`Could not read the installed version of ${name}.`)
		directory = parent
	}
}
