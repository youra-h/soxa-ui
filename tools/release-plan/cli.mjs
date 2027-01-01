import { execFileSync, spawnSync } from 'node:child_process'
import { loadRelease, prepareRelease, SCOPES } from './plan.mjs'
import { assertUiRelease } from './scopes.mjs'
import { upgradeGuideFor, requireUpgradeGuide } from '../release-compatibility/upgrade.mjs'

const [command, scope, ...extra] = process.argv.slice(2)
try {
	if (
		!['plan', 'prepare'].includes(command) ||
		(extra.length && (extra.length !== 1 || !['--alpha', '--beta'].includes(extra[0])))
	)
		throw new Error(
			`Usage: release:plan|release:prepare -- ${[...SCOPES, 'all'].join('|')} [--alpha|--beta]`,
		)

	if (command === 'prepare') assertUiRelease({ scope })

	const root = process.cwd()
	if (
		command === 'prepare' &&
		execFileSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' }).trim()
	)
		throw new Error('Prepare a release from a clean worktree')
	const channel = extra[0]?.slice(2)
	const release = await loadRelease(root, scope, { channel })
	if (release.manifest.packages.length)
		release.manifest.upgradeGuide = upgradeGuideFor(release.manifest)
	console.log(JSON.stringify(release.manifest, null, 2))
	if (command === 'prepare') {
		requireUpgradeGuide(root, release.manifest)
		execFileSync(process.execPath, ['tools/release-compatibility/cli.mjs', 'check'], {
			cwd: root,
			stdio: 'inherit',
		})
		await prepareRelease(root, release)
		const args = [
			'install',
			'--package-lock-only',
			'--ignore-scripts',
			'--no-audit',
			'--no-fund',
		]
		const npm = process.env.npm_execpath
		const result = npm
			? spawnSync(process.execPath, [npm, ...args], { cwd: root, stdio: 'inherit' })
			: spawnSync('npm ' + args.join(' '), { cwd: root, stdio: 'inherit', shell: true })
		if (result.error || result.status !== 0)
			throw new Error('Updating the release lockfile failed')
	}
} catch (error) {
	console.error(error.message)
	process.exitCode = 1
}
