// The standalone CLI checks run before any workspace dependencies are installed.
function isStableVersion(value) {
	if (typeof value !== 'string') return false

	const parts = value.split('.')
	return (
		parts.length === 3 &&
		parts.every((part) => /^(0|[1-9]\d*)$/.test(part) && Number.isSafeInteger(Number(part)))
	)
}

/** Every catalog ID needs an explicit minimum, including entries without a descriptor. */
export function validateAdapterVersions(components, minimums) {
	const ids = new Set(components.map(({ id }) => id))

	for (const id of ids) {
		if (!isStableVersion(minimums[id])) {
			throw new Error(
				`Missing or invalid minAdapterVersion for ${id}. Expected a stable x.y.z version.`,
			)
		}
	}

	for (const id of Object.keys(minimums)) {
		if (!ids.has(id))
			throw new Error(`Unknown CLI component in min-adapter-versions.json: ${id}`)
	}
}
