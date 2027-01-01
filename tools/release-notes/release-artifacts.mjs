// The publish runner receives only the packed archives and their Changesets plan.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { selectPublishPlan } from './release-notes.mjs'

const repository = 'git+https://github.com/youra-h/soxa-ui.git'

/** A package may appear only once across all dependency groups, including on retries. */
function publishEntries(plan) {
	const entries = plan.plan.flat()
	const names = new Set()

	for (const { name } of entries) {
		if (names.has(name)) throw new Error(name + ' must appear exactly once in the publish plan')

		names.add(name)
	}

	return entries.filter((entry) => entry.kind === 'publish')
}

/** Fail before packing if Changesets missed an unpublished version or included it twice. */
export function assertPublishSet(plan, missing) {
	const entries = publishEntries(plan)
	const versions = entries.map(({ name, version }) => name + '@' + version)

	if (!versions.length || !isDeepStrictEqual(versions.sort(), [...missing].sort())) {
		throw new Error('Changesets must select the missing approved versions exactly once')
	}
}

/**
 * Verify the build job's digest before using paths from the downloaded plan.
 * Changesets records each SHA-256 at pack time. Also check the manifest npm
 * will read from the archive, including the repository used for OIDC.
 */
export function verifyPack(approved, dir, digest) {
	const bytes = readFileSync(join(dir, 'publish-plan.json'))
	if (createHash('sha256').update(bytes).digest('hex') !== digest) {
		throw new Error('Unexpected Changesets plan digest')
	}

	const packed = JSON.parse(bytes.toString('utf8'))
	const selected = selectPublishPlan(approved, packed)
	if (!isDeepStrictEqual(packed, selected)) {
		throw new Error('Packed release differs from the approved packages or channel')
	}

	const entries = publishEntries(packed)
	if (!entries.length) throw new Error('No tarballs to publish')

	for (const { name, version, access, tarball } of entries) {
		const path = 'packages/' + name.slice(1).replace('/', '-') + '-' + version + '.tgz'
		if (access !== 'public' || tarball?.path !== path) {
			throw new Error('Unexpected publish access or tarball path for ' + name)
		}

		const file = join(dir, path)
		const hash = createHash('sha256').update(readFileSync(file)).digest('base64')
		if (tarball.integrity !== 'sha256-' + hash) {
			throw new Error('Unexpected tarball integrity for ' + name)
		}

		const manifest = JSON.parse(
			execFileSync('tar', ['-xOf', file, 'package/package.json'], { encoding: 'utf8' }),
		)
		if (
			manifest.name !== name ||
			manifest.version !== version ||
			manifest.repository?.url !== repository
		) {
			throw new Error('Unexpected package identity or repository for ' + name)
		}
	}
}
