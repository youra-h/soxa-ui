import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve, relative } from 'node:path'
import { allowedSolidImports, solidMechanisms } from '../../../tools/eslint/__tests__/solid-imports'

/**
 * Components delegate reactivity, lifecycle and context to the adapter.
 * This scan complements the ESLint rules for Vue, React and Solid. It checks
 * named imports before aliasing, Svelte runes and Angular lifecycle hooks.
 *
 * The adapter wrappers supply the mount ID or subtree locale. All four adapters
 * below must use their wrapper instead of importing createAdapterContext directly.
 * Svelte still reads $props.id() in the component as required by the compiler.
 */

const ROOT = resolve(__dirname, '../../..')

type TGuard = {
	readonly framework: string
	readonly dir: string
	readonly extensions: RegExp
	readonly test: (source: string) => string[]
}

/**
 * Снимает `//` и `/* *​/` комментарии перед сканированием — как и
 * `engine-extension-scope.spec.ts`, ловим имя в коде, а не в документации.
 * Грубый прогон по регулярке, а не по AST: для комментария с упоминанием
 * `ngOnInit()`, поясняющего момент вызова адаптера, точность AST не нужна.
 */
function stripComments(source: string): string {
	return source.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/.*$/gm, '')
}

/** Имена, импортированные из `{ ... } from '<module>'`, без алиасов (`as`). */
function importedNames(source: string, moduleRe: RegExp): Set<string> {
	const names = new Set<string>()
	const importRe = /import\s*\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g

	let match: RegExpExecArray | null

	while ((match = importRe.exec(source))) {
		const [, specifiers, moduleName] = match

		if (!moduleRe.test(moduleName)) continue

		for (const raw of specifiers.split(',')) {
			const name = raw
				.trim()
				.split(/\s+as\s+/)[0]
				?.trim()
			if (name) names.add(name)
		}
	}

	return names
}

const SOLID_FORBIDDEN = [
	'createSignal',
	'createMemo',
	'createEffect',
	'createRenderEffect',
	'createComputed',
	'createRoot',
	'createResource',
	'onMount',
	'onCleanup',
	'useContext',
	'children',
	'createUniqueId',
]

const SOLID_STORE_FORBIDDEN = [
	'createStore',
	'createMutable',
	'modifyMutable',
	'produce',
	'reconcile',
	'unwrap',
]
const SOLID_NAMESPACE_RE = /\bimport\s*\*\s*as\s+[\w$]+\s+from\s*['"]solid-js(?:\/store)?['"]/

const SVELTE_IMPORT_FORBIDDEN = ['onMount', 'onDestroy', 'getContext', 'setContext']
const SVELTE_RUNE_RE = /(?<![\w$])\$(?:state|derived|effect)\b(?=\s*[.(<])/

const ANGULAR_CALL_FORBIDDEN = [
	'signal',
	'computed',
	'effect',
	'inject',
	'linkedSignal',
	'resource',
	'rxResource',
	'afterRenderEffect',
	'afterEveryRender',
	'afterNextRender',
]
const ANGULAR_HOOK_RE =
	/\bng(OnChanges|OnInit|DoCheck|AfterContentInit|AfterContentChecked|AfterViewInit|AfterViewChecked|OnDestroy)\b/

const GUARDS: TGuard[] = [
	{
		framework: 'Solid',
		dir: 'packages/ui/solid/src/components',
		extensions: /\.tsx?$/,
		test(source) {
			const names = importedNames(source, /^solid-js(?:\/|$)/)
			const store = importedNames(source, /^solid-js\/store$/)
			const found = [
				...SOLID_FORBIDDEN.filter((name) => names.has(name)),
				...SOLID_STORE_FORBIDDEN.filter((name) => store.has(name)),
			]

			if (SOLID_NAMESPACE_RE.test(source)) found.push('Solid namespace import')

			// Сборка мимо `createSolidAdapterContext` теряет id монтирования
			// (`createUniqueId`) и локаль поддерева — как мимо
			// `createVueAdapterContext` у Vue
			if (importedNames(source, /^@soxa-ui\/setup$/).has('createAdapterContext')) {
				found.push('createAdapterContext (сборка — createSolidAdapterContext)')
			}

			return found
		},
	},
	{
		framework: 'Svelte',
		dir: 'packages/ui/svelte/src/components',
		// `.ts` — и setup-функции компонентов: сборку контекста зовут они
		extensions: /\.(svelte|ts)$/,
		test(source) {
			const names = importedNames(source, /^svelte$/)
			const found = SVELTE_IMPORT_FORBIDDEN.filter((name) => names.has(name))

			if (SVELTE_RUNE_RE.test(source)) found.push('$state/$derived/$effect')

			// Сборка мимо `createSvelteAdapterContext` теряет id монтирования
			// (`$props.id()`) и локаль поддерева — как мимо
			// `createVueAdapterContext` у Vue
			if (importedNames(source, /^@soxa-ui\/setup$/).has('createAdapterContext')) {
				found.push('createAdapterContext (сборка — createSvelteAdapterContext)')
			}

			return found
		},
	},
	{
		framework: 'Angular',
		dir: 'packages/ui/angular/src/components',
		extensions: /\.ts$/,
		test(source) {
			const names = importedNames(source, /^@angular\/core(?:\/rxjs-interop)?$/)
			const found = ANGULAR_CALL_FORBIDDEN.filter((name) => names.has(name))

			if (ANGULAR_HOOK_RE.test(source)) found.push('ngOn*/ngAfter*/ngDoCheck хуки')

			// Сборка мимо `createAngularAdapterContext` теряет локаль поддерева — как
			// мимо `createVueAdapterContext` у Vue
			if (importedNames(source, /^@soxa-ui\/setup$/).has('createAdapterContext')) {
				found.push('createAdapterContext (сборка — createAngularAdapterContext)')
			}

			return found
		},
	},
	{
		framework: 'Web Components',
		dir: 'packages/ui/webc/src/components',
		extensions: /\.ts$/,
		test(source) {
			// Сборка мимо `createWebcAdapterContext` теряет локаль поддерева — как
			// мимо `createVueAdapterContext` у Vue
			return importedNames(source, /^@soxa-ui\/setup$/).has('createAdapterContext')
				? ['createAdapterContext (сборка — createWebcAdapterContext)']
				: []
		},
	},
]

function collectFiles(dir: string, extensions: RegExp, files: string[] = []): string[] {
	for (const name of readdirSync(dir)) {
		const full = join(dir, name)
		const stat = statSync(full)

		if (stat.isDirectory()) {
			collectFiles(full, extensions, files)
		} else if (extensions.test(name)) {
			files.push(full)
		}
	}

	return files
}

function toRelative(file: string): string {
	return relative(ROOT, file).split('\\').join('/')
}

function guardFor(framework: string) {
	const guard = GUARDS.find((entry) => entry.framework === framework)

	if (!guard) throw new Error(`Missing component guard for ${framework}`)

	return guard.test
}

describe('framework mechanisms in component fixtures', () => {
	it.each([
		{ framework: 'Svelte', violation: '$state(0)', allowed: 'const id = $props.id()' },
		{ framework: 'Angular', violation: 'ngOnInit() {}', allowed: 'ngOnInitHelper() {}' },
	])(
		'$framework detects both files in either order on every scan',
		({ framework, violation, allowed }) => {
			const scan = guardFor(framework)
			const late = ' '.repeat(200) + violation

			for (const files of [
				[late, violation],
				[violation, late],
			]) {
				const scans = [...files, ...files].map((source) => scan(source).length)

				expect(scans).toEqual([1, 1, 1, 1])
				expect(scan(allowed)).toEqual([])
			}
		},
	)

	it.each([
		'$state(0)',
		'$state<number>(0)',
		'$state.raw({})',
		'$state.snapshot(value)',
		'const copy = { ...$state.snapshot(value) }',
		'$derived(value)',
		'$derived.by(() => value)',
		'$effect(() => {})',
		'$effect.pre(() => {})',
		'$effect.root(() => {})',
	])('detects the Svelte rune %s', (source) => {
		expect(guardFor('Svelte')(source)).toContain('$state/$derived/$effect')
	})

	it('allows Svelte component props and identifiers that resemble runes', () => {
		const source = 'const { ref = $bindable() } = $props()\n$stateful()'

		expect(guardFor('Svelte')(source)).toEqual([])
	})

	it('allows Angular component metadata and unrelated resource imports', () => {
		const source = `import { Component } from '@angular/core'
			import { resource } from './resource'`

		expect(guardFor('Angular')(source)).toEqual([])
	})

	it.each([
		'linkedSignal',
		'resource',
		'afterRenderEffect',
		'afterEveryRender',
		'afterNextRender',
		'rxResource',
	])('detects the Angular import %s before aliasing', (name) => {
		const module = name === 'rxResource' ? '@angular/core/rxjs-interop' : '@angular/core'
		const source = `import { ${name} as local } from '${module}'`

		expect(guardFor('Angular')(source)).toEqual([name])
	})

	it.each(solidMechanisms)('detects $name from $module before aliasing', ({ name, module }) => {
		const source = `import { ${name} as local } from '${module}'`

		expect(guardFor('Solid')(source)).toEqual([name])
	})

	it.each(['solid-js', 'solid-js/store'])('rejects namespace imports from %s', (module) => {
		expect(guardFor('Solid')(`import * as Solid from '${module}'`)).toEqual([
			'Solid namespace import',
		])
	})

	it.each(allowedSolidImports)('allows %s', (source) => {
		expect(guardFor('Solid')(source)).toEqual([])
	})
})

describe('framework mechanisms guard (components)', () => {
	for (const guard of GUARDS) {
		it(`${guard.framework}: запрещает механизмы фреймворка в src/components/**`, () => {
			const dir = join(ROOT, guard.dir)
			const violations = collectFiles(dir, guard.extensions)
				.map((file) => ({
					relPath: toRelative(file),
					source: stripComments(readFileSync(file, 'utf-8')),
				}))
				.map(({ relPath, source }) => ({ relPath, found: guard.test(source) }))
				.filter(({ found }) => found.length > 0)
				.map(({ relPath, found }) => `${relPath}: ${found.join(', ')}`)

			expect(
				violations,
				`Механизм фреймворка в src/components/** (см. AGENTS.md, "Механизмы` +
					` фреймворка — только в адаптерном слое"):\n${violations.join('\n')}`,
			).toEqual([])
		})
	}
})
