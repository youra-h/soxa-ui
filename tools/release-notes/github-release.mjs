import { execFileSync } from 'node:child_process'

const query = `
query($owner: String!, $repo: String!, $tag: String!, $ref: String!) {
  repository(owner: $owner, name: $repo) {
    ref(qualifiedName: $ref) {
      target {
        ... on Commit { oid }
        ... on Tag { target { ... on Commit { oid } } }
      }
    }
    release(tagName: $tag) { isDraft isPrerelease tagCommit { oid } }
  }
}`

/** Only an explicit null from GitHub means the tag or release is absent. */
export function readGitHubRelease(tag) {
	const output = execFileSync(
		'gh',
		[
			'api',
			'graphql',
			'-F',
			'owner={owner}',
			'-F',
			'repo={repo}',
			'-f',
			'tag=' + tag,
			'-f',
			'ref=refs/tags/' + tag,
			'-f',
			'query=' + query,
		],
		{ encoding: 'utf8' },
	)

	return JSON.parse(output).data.repository
}

/** Reuse a matching release or verify the actual tag again after creation. */
export function ensureRelease({ tag, sha, prerelease }, create, read = readGitHubRelease) {
	function matches() {
		const { ref, release } = read(tag)
		const commit = ref?.target?.oid ?? ref?.target?.target?.oid

		if (ref !== null && (!commit || commit !== sha))
			throw new Error(`Expected ${tag} at ${sha}, found ${commit ?? 'unknown target'}`)

		if (release === null) return false

		if (
			!commit ||
			release?.tagCommit?.oid !== sha ||
			release.isDraft !== false ||
			release.isPrerelease !== prerelease
		)
			throw new Error(
				`Cannot confirm GitHub release ${tag} at ${sha} on the expected channel`,
			)

		return true
	}

	if (matches()) return

	// GitHub ignores --target if the tag appeared after our first lookup.
	create()
	if (!matches()) throw new Error('Missing GitHub release after creation: ' + tag)
}
