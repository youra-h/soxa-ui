export const SCOPES = ['components', 'themes', 'icons']

/** One release boundary for planning, publication validation and GitHub histories. */
export function scopeOfPackage(pkg, shared) {
	if (shared.has(pkg.name)) return 'components'
	if (pkg.dir?.startsWith('packages/themes/')) return 'themes'
	if (pkg.dir?.startsWith('packages/icons/')) return 'icons'
	throw new Error('Unknown release scope: ' + pkg.name)
}

/** Reject stale plans even if the former package is listed under a valid scope. */
export function assertUiRelease({ scope, packages = [] }) {
	if (scope !== undefined && scope !== 'all' && !SCOPES.includes(scope))
		throw new Error('Unknown release scope: ' + scope)

	if (packages.some((pkg) => pkg.name === '@soxa-ui/cli')) {
		throw new Error('@soxa-ui/cli is no longer published from this repository')
	}
}

export function includesScope(scope, packageScope) {
	return scope === packageScope || scope === 'all'
}
