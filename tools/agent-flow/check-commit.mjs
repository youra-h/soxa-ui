/** Git-native commit-message guard, independent of the AI client. */
import { readFileSync } from 'node:fs'

const file = process.argv[2]
if (!file) throw new Error('Usage: node tools/agent-flow/check-commit.mjs <message-file>')
const message = readFileSync(file, 'utf8')
	.split(/\r?\n/)
	.filter((line) => !line.startsWith('#'))
	.join('\n')
if (/[\u0400-\u04ff]/.test(message)) {
	console.error('Commit messages must be written in English.')
	process.exitCode = 1
}
const aiIdentity =
	/\b(?:copilot|claude|anthropic|codex|chatgpt|openai|gemini|cursor(?:agent)?|windsurf|devin|aider|cline|roo[ -]?code|amazon[ -]?q|qwen|deepseek|grok)\b/i
const aiAttribution = /^\s*Co-authored-by\s*:\s*(.*)$|generated (?:with|by)\s+([^\r\n]*)/im

if (
	message.split(/\r?\n/).some((line) => {
		const attribution = line.match(aiAttribution)
		return attribution && aiIdentity.test(attribution[1] ?? attribution[2])
	})
) {
	console.error('Do not add AI attribution to commit messages.')
	process.exitCode = 1
}
