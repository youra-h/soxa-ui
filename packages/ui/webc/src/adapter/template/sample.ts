type TSampleUpdate = (scope: object) => void

/** A library clone can read only the top-level keys declared by its slot. */
export const sampleKeys = new WeakMap<DocumentFragment, ReadonlySet<string>>()

const attribute = /^(?:aria-[\w-]+|data-(?!bind(?:-|$))[\w-]+|title|role|lang|dir)$/i
const property =
	/^(?:--[\w-]+|(?:background-|border-)?color|fill|stroke|opacity|(?:min-|max-)?(?:width|height)|font-size|font-weight|text-align)$/
const literal =
	/^(?:[a-zA-Z]+|#[\da-fA-F]{3,8}|[+-]?(?:\d*\.)?\d+(?:%|px|em|rem|vh|vw|deg)?|(?:rgba?|hsla?)\([\d.,%+\s/-]+\))$/

/** Trusted theme variables may supply colors, never SVG paint servers or fallback expressions. */
function safeStyle(name: string, value: string): boolean {
	if (literal.test(value)) return true

	return (
		(name.startsWith('--') || name.endsWith('color')) &&
		/^var\(--[a-zA-Z_][\w-]*\)$/.test(value)
	)
}

/** Resolve public data and class accessors without invoking methods or walking Object.prototype. */
function scalar(scope: object, path: string[]): string | undefined {
	let value: unknown = scope

	for (const key of path) {
		if (!value || typeof value !== 'object') return

		try {
			let owner: object | null = value

			while (owner && owner !== Object.prototype && !Object.hasOwn(owner, key)) {
				owner = Object.getPrototypeOf(owner)
			}

			if (!owner || owner === Object.prototype) return
			if (owner !== value && !Object.getOwnPropertyDescriptor(owner, key)?.get) return

			value = Reflect.get(value, key)
		} catch {
			// A getter may be unavailable while a model is being detached.
			return
		}
	}

	if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
		return String(value)
	}
}

function pathOf(source: string, keys: ReadonlySet<string> | undefined): string[] | undefined {
	const path = source.trim().split('.')

	if (
		(keys === undefined || keys.has(path[0])) &&
		path.every(
			(key) =>
				/^(?:[a-zA-Z$][\w$-]*|\d+)$/.test(key) &&
				key !== 'constructor' &&
				key !== 'prototype',
		)
	) {
		return path
	}
}

/** Compile declarations once while their nodes still belong to the sample. */
function declarations(
	node: Element,
	style: boolean,
	updates: TSampleUpdate[],
	keys: ReadonlySet<string> | undefined,
): void {
	const source = node.getAttribute(style ? 'data-bind-style' : 'data-bind-attr')

	if (!source) return

	for (const entry of source.split(';')) {
		const [name, sourcePath, extra] = entry.split(':').map((part) => part.trim())

		if (!name || !sourcePath || extra !== undefined) continue

		const path = pathOf(sourcePath, keys)

		if (!path) continue

		if (style) {
			if (!property.test(name) || !('style' in node)) continue

			const css = (node as HTMLElement | SVGElement).style

			let previous: string | undefined | null = null

			updates.push((scope) => {
				const value = scalar(scope, path)?.trim()

				if (previous === value) return

				previous = value

				// CSSOM ignores invalid assignments, which would leave the previous record's style.
				css.removeProperty(name)

				// Custom properties accept arbitrary tokens, including URLs and escaped functions.
				if (value && safeStyle(name, value)) css.setProperty(name, value)
			})
		} else if (attribute.test(name)) {
			updates.push((scope) => {
				const value = scalar(scope, path)

				if (value === undefined) node.removeAttribute(name)
				else if (node.getAttribute(name) !== value) node.setAttribute(name, value)
			})
		}
	}
}

/**
 * Capture scalar bindings before inserting a cloned slot sample. Call the returned
 * function initially and on each data change, even after the fragment has emptied.
 * Static samples return undefined. Template markup must come from a trusted author.
 */
export function bindSample(copy: DocumentFragment): TSampleUpdate | undefined {
	const updates: TSampleUpdate[] = []
	const keys = sampleKeys.get(copy)

	for (const node of copy.querySelectorAll('[data-bind], [data-bind-attr], [data-bind-style]')) {
		if (node.closest('script, style, iframe, object, embed, template')) continue

		const path = pathOf(node.getAttribute('data-bind') ?? '', keys)

		// Text targets are leaves. Never remove a nested control or its focus.
		if (path && !node.childElementCount) {
			updates.push((scope) => {
				const text = scalar(scope, path) ?? ''

				if (node.textContent !== text) node.textContent = text
			})
		}

		declarations(node, false, updates, keys)
		declarations(node, true, updates, keys)
	}

	if (updates.length) {
		return (scope) => {
			for (const update of updates) update(scope)
		}
	}
}
