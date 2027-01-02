import postcss, { type AtRule, type Root } from 'postcss'

/** Document motion preferences must also reach components in a nested scope. */
const motion =
	/^:where\((:root(?:\[data-so-motion=[^\]]+\]|:not\(\[data-so-motion=[^\]]+\]\)))\)\s+/

/**
 * Scope ordinary appearance rules to the nearest theme, including a portaled
 * panel or component carrying the theme attribute on its own root.
 * The explicit zero-specificity anchor avoids the implicit descendant selector.
 */
function scopeAppearance(layer: AtRule, boundary: string) {
	const scope = postcss.atRule({ name: 'scope', params: boundary })

	// Animation names must remain visible to components in every scope.
	for (const node of [...(layer.nodes ?? [])]) {
		if (node.type === 'atrule' && node.name.endsWith('keyframes')) continue

		scope.append(node)
	}

	if (!scope.nodes?.length) return

	scope.walkRules((rule) => {
		rule.selectors = rule.selectors.map((selector) => {
			const local = selector.replace(motion, ':where($1 *)')

			return ':where(:scope,:scope *)' + local
		})
	})

	layer.append(scope)
}

/**
 * Selectors stop at the next boundary, but custom properties inherit across
 * it. Restore the shared scale for overridden sizes and clear theme-only
 * values. Explicit scheme selectors outrank these zero-specificity defaults.
 */
function isolateTokens(layer: AtRule, defaults: Map<string, string>) {
	const reset = postcss.rule({ selector: ':where([data-so-theme])' })
	const names = new Set<string>()

	layer.walkRules((rule) => {
		rule.selectors = rule.selectors.map((selector) =>
			selector === ':root' ? ':root:where(:not([data-so-theme]))' : selector,
		)

		rule.walkDecls(/^--so-/, ({ prop }) => {
			names.add(prop)
		})
	})

	for (const prop of names) {
		reset.append({ prop, value: defaults.get(prop) ?? 'initial' })
	}

	layer.prepend(reset)
}

/** Apply the same boundaries before extracting either full or selective sheets. */
export function scopeTheme(root: Root, theme: 'oren' | 'burg') {
	const explicit = '[data-so-theme=' + theme + '],[data-so-theme=' + theme + '-dark]'
	const implicit = theme === 'oren' ? ':root:not([data-so-theme]),' : ''
	const boundary = '(' + implicit + explicit + ') to ([data-so-theme])'
	const defaults = new Map<string, string>()

	root.walkRules(':root', (rule) => {
		rule.walkDecls(/^--so-/, ({ prop, value }) => {
			defaults.set(prop, value)
		})
	})

	root.walkAtRules('layer', (layer) => {
		if (!layer.nodes || !layer.params.startsWith('components.so.')) return

		if (layer.params === 'components.so.tokens') isolateTokens(layer, defaults)
		else scopeAppearance(layer, boundary)
	})
}
