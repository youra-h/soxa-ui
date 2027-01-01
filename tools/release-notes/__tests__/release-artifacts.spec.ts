import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'
import { assertPublishSet, verifyPack } from '../release-artifacts.mjs'

const core = { name: '@soxa-ui/core', version: '1.5.0' }
const setup = { name: '@soxa-ui/setup', version: '1.5.0' }
const approved = [core, setup]
const repository = { url: 'git+https://github.com/youra-h/soxa-ui.git' }
const dirs: string[] = []

afterEach(() => {
	for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true })
})

/** A partial retry packs core only. Setup is already in the registry. */
function fixture(manifest = { ...core, repository }) {
	const dir = mkdtempSync(join(tmpdir(), 'ui-release-'))
	dirs.push(dir)
	mkdirSync(join(dir, 'packages'))
	mkdirSync(join(dir, 'package'))
	writeFileSync(join(dir, 'package/package.json'), JSON.stringify(manifest))

	const path = 'packages/soxa-ui-core-1.5.0.tgz'
	const file = join(dir, path)
	execFileSync('tar', ['-czf', file, '-C', dir, 'package/package.json'])
	const integrity = 'sha256-' + createHash('sha256').update(readFileSync(file)).digest('base64')
	const entry = {
		...core,
		kind: 'publish',
		tag: 'latest',
		access: 'public',
		tarball: { path, integrity },
	}

	function save(...plan: unknown[][]) {
		const bytes = JSON.stringify({ version: 1, plan })
		writeFileSync(join(dir, 'publish-plan.json'), bytes)
		return createHash('sha256').update(bytes).digest('hex')
	}

	return { dir, entry, save, file }
}

describe('UI release artifacts', () => {
	it('requires the exact missing set before packing, independent of dependency order', () => {
		const releases = approved.map((pkg) => ({ ...pkg, kind: 'publish' }))
		const missing = ['@soxa-ui/setup@1.5.0', '@soxa-ui/core@1.5.0']

		expect(() => assertPublishSet({ plan: [releases] }, missing)).not.toThrow()
		for (const entries of [[], [releases[0]], [...releases, releases[0]]]) {
			expect(() => assertPublishSet({ plan: [entries] }, missing)).toThrow('exactly once')
		}
	})

	it('rejects duplicate packages even when the missing list repeats them too', () => {
		const entry = { ...core, kind: 'publish' }
		const plan = [[entry], [entry]]
		const missing = ['@soxa-ui/core@1.5.0', '@soxa-ui/core@1.5.0']

		expect(() => assertPublishSet({ plan }, missing)).toThrow('exactly once')
	})

	it('rejects a package repeated across downloaded groups with a matching digest', () => {
		const { dir, entry, save } = fixture()
		const digest = save([entry], [entry])

		expect(() => verifyPack(approved, dir, digest)).toThrow('exactly once')
	})

	it('accepts a verified subset when retrying a partial release', () => {
		const { dir, entry, save } = fixture()
		const digest = save([entry])

		expect(() => verifyPack(approved, dir, digest)).not.toThrow()
	})

	it('rejects a replaced plan or changed archive', () => {
		const { dir, entry, save, file } = fixture()
		const digest = save([entry])

		expect(() => verifyPack(approved, dir, '')).toThrow('digest')
		writeFileSync(file, 'changed')
		expect(() => verifyPack(approved, dir, digest)).toThrow('integrity')
	})

	it('rejects a different package, channel, version, path or access even with a matching digest', () => {
		const { dir, entry, save } = fixture()

		for (const patch of [{ name: '@soxa-ui/cli' }, { tag: 'beta' }, { version: '1.5.1' }]) {
			const digest = save([{ ...entry, ...patch }])
			expect(() => verifyPack(approved, dir, digest)).toThrow('approved')
		}

		for (const patch of [{ tarball: { path: '../archive.tgz' } }, { access: 'restricted' }]) {
			const digest = save([{ ...entry, ...patch }])
			expect(() => verifyPack(approved, dir, digest)).toThrow('access or tarball path')
		}
	})

	it.each([
		{ ...setup, repository },
		{ ...core, repository: { url: 'https://example.org' } },
	])('checks the package identity inside the archive', (manifest) => {
		const { dir, entry, save } = fixture(manifest)
		const digest = save([entry])

		expect(() => verifyPack(approved, dir, digest)).toThrow('identity or repository')
	})
})
