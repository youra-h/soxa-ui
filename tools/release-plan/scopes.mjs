export const SCOPES = ['components', 'themes', 'icons', 'cli']

/** One release boundary for planning, publication validation and GitHub histories. */
export function scopeOfPackage(pkg, shared) {
	if (shared.has(pkg.name)) return 'components'
	if (pkg.dir === 'packages/cli') return 'cli'
	if (pkg.dir?.startsWith('packages/themes/')) return 'themes'
	if (pkg.dir?.startsWith('packages/icons/')) return 'icons'
	throw new Error('Unknown release scope: ' + pkg.name)
}

/** CLI plans remain readable while its release channel moves out of this repository. */
export function assertUiRelease({ scope, packages = [] }) {
	if (scope === 'cli' || packages.some((pkg) => pkg.name === '@soxa-ui/cli')) {
		throw new Error('@soxa-ui/cli releases are frozen in this repository')
	}
}

export function includesScope(scope, packageScope) {
	return scope === packageScope || (scope === 'all' && packageScope !== 'cli')
}
