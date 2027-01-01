import { describe, expect, it } from 'vitest'
import {
	publicationTag,
	releaseGroups,
	packagesOfPlan,
	assertPlannedUnpublished,
	registryVersion,
	selectPublishPlan,
} from '../release-notes.mjs'

const shared = new Set(['@soxa-ui/core'])
const packages = [
	{ name: '@soxa-ui/core', version: '0.3.0', dir: 'packages/core' },
	{ name: '@soxa-ui/theme-oren', version: '0.3.0', dir: 'packages/themes/oren' },
	{ name: '@soxa-ui/icons-material', version: '0.3.0', dir: 'packages/icons/material' },
]
describe('release publication scope', () => {
	it('leaves the CLI seed unpublished during other releases', () => {
		const cli = { name: '@soxa-ui/cli', dir: 'packages/cli', version: '0.0.0' }
		expect(() => assertPlannedUnpublished(packages, [cli])).not.toThrow()
		expect(() => assertPlannedUnpublished(packages, [{ ...cli, version: '0.1.0' }])).toThrow(
			'outside',
		)
		expect(releaseGroups([...packages, cli], shared).at(-1)).toEqual([cli])
	})

	it.each(['0.0.0', '0.0.5', '0.0.5-beta.0'])('rejects frozen CLI plans for %s', (version) => {
		const cli = { name: '@soxa-ui/cli', dir: 'packages/cli', version }
		const entry = { ...cli, scope: 'cli' }
		const checkout = [...packages, cli]
		const frozen = '@soxa-ui/cli releases are frozen'

		for (const scope of ['cli', 'all']) {
			const plan = { schemaVersion: 1, scope, packages: [entry] }
			expect(() => packagesOfPlan(plan, checkout, shared)).toThrow(frozen)
		}

		const mixed = [packages[0], cli].map((pkg) => ({ ...pkg, scope: 'components' }))
		const mislabeled = { schemaVersion: 1, scope: 'components', packages: mixed }
		expect(() => packagesOfPlan(mislabeled, checkout, shared)).toThrow(frozen)

		const candidate = { version: 1, plan: [[{ ...cli, kind: 'publish' }]] }
		expect(() => selectPublishPlan(mixed, candidate)).toThrow(frozen)
	})

	it('limits Changesets artifacts to approved versions and preserves the approved channel', () => {
		const approved = { name: '@soxa-ui/core', version: '1.0.0-beta.0' }
		const release = { ...approved, kind: 'publish', tag: 'latest' }
		const cli = { name: '@soxa-ui/cli', version: '0.0.0', kind: 'publish', tag: 'latest' }
		const old = { ...approved, version: '0.1.0', kind: 'tag-only' }
		const plan = selectPublishPlan([approved], { version: 1, plan: [[old], [release, cli]] })
		expect(plan).toEqual({ version: 1, plan: [[{ ...release, tag: 'beta' }]] })
	})
	it('creates separate histories for components, themes and icons', () => {
		expect(releaseGroups(packages, shared)).toEqual(packages.map((pkg) => [pkg]))
	})
	it('validates exact versions, scope and duplicate entries', () => {
		const plan = {
			schemaVersion: 1,
			scope: 'icons',
			packages: [{ ...packages[2], scope: 'icons' }],
		}
		expect(packagesOfPlan(plan, packages, shared)).toEqual([packages[2]])
		expect(() =>
			packagesOfPlan(
				{ ...plan, packages: [{ ...plan.packages[0], version: '0.3.1' }] },
				packages,
				shared,
			),
		).toThrow('checkout')
		expect(() =>
			packagesOfPlan(
				{ ...plan, packages: [...plan.packages, ...plan.packages] },
				packages,
				shared,
			),
		).toThrow('checkout')
		expect(() => packagesOfPlan({ ...plan, scope: 'themes' }, packages, shared)).toThrow(
			'scope',
		)
	})
	it('blocks publication of an unrelated unpublished package', () => {
		expect(() => assertPlannedUnpublished([packages[2]], [packages[0], packages[2]])).toThrow(
			'outside',
		)
		expect(() => assertPlannedUnpublished([packages[2]], [])).not.toThrow()
	})
	it('treats only registry E404 as an unpublished version', () => {
		expect(registryVersion('pkg', { status: 0, stdout: '"0.3.0"' })).toBe('0.3.0')
		expect(
			registryVersion('pkg', { status: 1, stdout: '{"error":{"code":"E404"}}' }),
		).toBeUndefined()
		for (const code of ['E401', 'E403', 'ENOTFOUND', 'ETIMEDOUT']) {
			expect(() =>
				registryVersion('pkg', { status: 1, stdout: JSON.stringify({ error: { code } }) }),
			).toThrow('Cannot verify')
		}
		expect(() => registryVersion('pkg', { status: 1, stdout: '' })).toThrow('Cannot verify')
	})
})

it('keeps prereleases off latest and rejects mixed or unknown channels', () => {
	expect(publicationTag(packages)).toBe('latest')
	expect(publicationTag([{ version: '0.4.0-beta.0' }, { version: '0.3.1-beta.0' }])).toBe('beta')
	expect(publicationTag([{ version: '1.3.0-alpha.0' }, { version: '1.3.0-alpha.0' }])).toBe(
		'alpha',
	)
	expect(() => publicationTag([{ version: '0.4.0-beta.0' }, { version: '0.3.0' }])).toThrow(
		'Mixed',
	)
	expect(() => publicationTag([{ version: '0.4.0-rc.0' }])).toThrow('unsupported')
	expect(() =>
		packagesOfPlan(
			{
				schemaVersion: 1,
				scope: 'all',
				channel: 'beta',
				packages: [{ ...packages[0], scope: 'components' }],
			},
			packages,
			shared,
		),
	).toThrow('channel')
})
