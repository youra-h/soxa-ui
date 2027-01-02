import { describe, expect, it } from 'vitest'
import postcss from 'postcss'
import { scopeTheme } from '../../build/scope'

describe('theme boundaries', () => {
	it.each(['oren', 'burg'] as const)(
		'scopes %s appearance and keeps animation names global',
		(theme) => {
			const root = postcss.parse(
				'@layer components.so.dialog{.so-dialog,.so-dialog__title{color:red}@keyframes fade{to{opacity:1}}}',
			)

			scopeTheme(root, theme)

			const scope = root.first
			if (scope?.type !== 'atrule') throw new Error('Missing component layer')

			const boundary = scope.nodes?.find(
				(node) => node.type === 'atrule' && node.name === 'scope',
			)
			if (boundary?.type !== 'atrule') throw new Error('Missing theme boundary')

			expect(boundary.params).toContain(
				'[data-so-theme=' + theme + '-dark]) to ([data-so-theme])',
			)
			expect(boundary.params.includes(':root:not([data-so-theme])')).toBe(theme === 'oren')
			expect(boundary.toString()).toContain(':where(:scope,:scope *).so-dialog__title')
			expect(boundary.toString()).not.toContain('@keyframes')
			expect(
				scope.nodes?.some((node) => node.type === 'atrule' && node.name === 'keyframes'),
			).toBe(true)
		},
	)

	it('restores Base sizes and stops theme-only tokens at a foreign boundary', () => {
		const root = postcss.parse(
			'@layer base.so.button{:root{--so-size:2rem}}' +
				'@layer components.so.tokens{:root,[data-so-theme=oren]{--so-size:1rem;--so-only:red}}',
		)

		scopeTheme(root, 'oren')

		const values = new Map<string, string>()
		root.walkRules(':where([data-so-theme])', (rule) => {
			rule.walkDecls((decl) => {
				values.set(decl.prop, decl.value)
			})
		})

		expect(values.get('--so-size')).toBe('2rem')
		expect(values.get('--so-only')).toBe('initial')
		expect(root.toString()).toContain(':root:where(:not([data-so-theme]))')
	})
})
