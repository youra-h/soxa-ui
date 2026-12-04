import { readFile } from 'node:fs/promises'

export async function readJson(path, fallback) {
	let source
	try {
		source = await readFile(path, 'utf8')
	} catch (error) {
		if (error.code === 'ENOENT' && fallback !== undefined) return fallback
		throw error
	}

	let data
	try {
		data = JSON.parse(source.replace(/^\uFEFF/, ''))
	} catch {
		throw new Error(`${path} contains invalid JSON.`)
	}
	if (!data || typeof data !== 'object' || Array.isArray(data)) {
		throw new Error(`${path} must contain a JSON object.`)
	}
	return data
}

export async function readConfig(framework) {
	const defaults = {
		componentsDir: framework === 'angular' ? 'src/app/components/ui' : 'src/components/ui',
		componentPrefix: '',
		importPrefix: 'Soxa',
	}
	const input = await readJson('soxa.json', {})
	for (const key of Object.keys(input)) {
		if (!Object.hasOwn(defaults, key)) throw new Error(`Unknown option "${key}" in soxa.json.`)
	}

	const config = { ...defaults, ...input }
	// Use the same portable relative path rules on Windows and POSIX.
	const path =
		typeof config.componentsDir === 'string'
			? config.componentsDir.replace(/[\\/]+$/, '').split(/[\\/]/)
			: []
	if (
		!path.length ||
		path.some(
			(part) =>
				part !== '.' &&
				(!part ||
					/[<>:"|?*\p{Cc}]/u.test(part) ||
					/[ .]$/.test(part) ||
					/^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i.test(part)),
		)
	) {
		throw new Error('componentsDir must be a portable path inside the project, without "..".')
	}
	for (const key of ['componentPrefix', 'importPrefix']) {
		const value = config[key]
		if (key === 'componentPrefix' && value === '') continue
		if (typeof value !== 'string' || !/^[A-Z][A-Za-z0-9]*$/.test(value)) {
			throw new Error(
				`${key} must start with an uppercase letter and contain only ASCII letters and digits.`,
			)
		}
	}
	if (config.componentPrefix === config.importPrefix) {
		throw new Error('componentPrefix and importPrefix must be different.')
	}

	return { ...config, directoryParts: path.filter((part) => part !== '.') }
}
