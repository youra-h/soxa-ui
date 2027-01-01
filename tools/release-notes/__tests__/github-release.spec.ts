import { describe, expect, it, vi } from 'vitest'
import { ensureRelease } from '../github-release.mjs'

const sha = 'a'.repeat(40)
const other = 'b'.repeat(40)
const stable = { isDraft: false, isPrerelease: false, tagCommit: { oid: sha } }
const ref = { target: { oid: sha } }
const missing = { ref: null, release: null }

describe('GitHub release tags', () => {
	it.each(['v1.5.0', '@soxa-ui/theme-base@0.8.7', '@soxa-ui/icons-material@0.3.7'])(
		'creates %s once and rechecks the published commit',
		(tag) => {
			const read = vi
				.fn()
				.mockReturnValueOnce(missing)
				.mockReturnValue({ ref, release: stable })
			const create = vi.fn()

			ensureRelease({ tag, sha, prerelease: false }, create, read)
			ensureRelease({ tag, sha, prerelease: false }, create, read)

			expect(create).toHaveBeenCalledOnce()
			expect(read).toHaveBeenCalledTimes(3)
			expect(read).toHaveBeenCalledWith(tag)
		},
	)

	it('resumes a partial release by creating only the missing group', () => {
		const tag = '@soxa-ui/theme-base@0.8.7'
		const read = vi
			.fn()
			.mockReturnValueOnce({ ref, release: stable })
			.mockReturnValueOnce({ ref, release: null })
			.mockReturnValueOnce({ ref, release: stable })
		const create = vi.fn()

		for (const group of ['v1.5.0', tag]) {
			ensureRelease({ tag: group, sha, prerelease: false }, () => create(group), read)
		}

		expect(create.mock.calls).toEqual([[tag]])
	})

	it('accepts an annotated tag and preserves the prerelease channel', () => {
		const annotated = { target: ref }
		const read = vi
			.fn()
			.mockReturnValueOnce({ ref: annotated, release: null })
			.mockReturnValue({ ref: annotated, release: { ...stable, isPrerelease: true } })
		const create = vi.fn()

		ensureRelease({ tag: 'v1.5.0-beta.0', sha, prerelease: true }, create, read)

		expect(create).toHaveBeenCalledOnce()
	})

	it.each([
		{ ref: { target: { oid: other } }, release: null },
		{ ref: { target: { target: { oid: other } } }, release: null },
		{ ref, release: { ...stable, targetCommitish: sha, tagCommit: { oid: other } } },
		{ ref: null, release: stable },
		{ ref, release: { ...stable, isDraft: true } },
		{ ref, release: { ...stable, isPrerelease: true } },
		{ ref, release: undefined },
		{ ref: undefined, release: null },
	])('rejects a conflicting or incomplete lookup %# before writing', (state) => {
		const create = vi.fn()

		expect(() =>
			ensureRelease({ tag: 'v1.5.0', sha, prerelease: false }, create, () => state),
		).toThrow()
		expect(create).not.toHaveBeenCalled()
	})

	it('stops on a lookup error without creating a release', () => {
		const create = vi.fn()
		const read = () => {
			throw new Error('lookup failed')
		}

		expect(() =>
			ensureRelease({ tag: 'v1.5.0', sha, prerelease: false }, create, read),
		).toThrow('lookup failed')
		expect(create).not.toHaveBeenCalled()
	})

	it.each([missing, { ref: { target: { oid: other } }, release: stable }])(
		'rejects missing or moved tags after creation %#',
		(state) => {
			const read = vi.fn().mockReturnValueOnce(missing).mockReturnValue(state)
			const create = vi.fn()

			expect(() =>
				ensureRelease({ tag: 'v1.5.0', sha, prerelease: false }, create, read),
			).toThrow()
			expect(create).toHaveBeenCalledOnce()
		},
	)
})
