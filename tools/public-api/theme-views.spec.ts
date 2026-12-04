import { describe, expect, it } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import ts from 'typescript'

const root = resolve(import.meta.dirname, '../..')
const adapters = ['vue', 'react', 'solid', 'svelte', 'angular', 'webc'] as const
type TAdapter = (typeof adapters)[number]
const components = [
	['Button', 'raised'],
	['Accordion', 'disclosure'],
	['ListBox', 'striped'],
	['Tags', 'chips'],
] as const

function propsType(adapter: TAdapter, name: string): string {
	switch (adapter) {
		case 'vue':
			return `InstanceType<typeof ui.${name}>['$props']`
		case 'react':
		case 'solid':
			return `Parameters<typeof ui.${name}>[0]`
		case 'svelte':
			return `ComponentProps<typeof ui.${name}>`
		case 'angular':
			return `ui.T${name}Component`
		case 'webc':
			return `ui.T${name}ElementProps`
	}
}

/** Compile a fresh consumer: no bundled theme or adapter test fixture can widen its registries. */
function diagnostics(adapter: TAdapter, withViews: boolean): string[] {
	const entry = resolve(root, 'node_modules/.cache/theme-view-consumer.ts')
	const paths = Object.fromEntries(
		['core', 'setup', 'plugins', adapter].map((name) => {
			const directory = resolve(
				root,
				'packages',
				adapters.includes(name as TAdapter) ? 'ui/' + name : name,
			)
			const manifest = JSON.parse(readFileSync(resolve(directory, 'package.json'), 'utf8'))
			const file = resolve(directory, manifest.exports?.['.']?.types ?? manifest.types)
			if (!existsSync(file))
				throw new Error('Build packages before checking consumer views: ' + file)
			return ['@soxa-ui/' + name, [file]]
		}),
	)
	const declarations = withViews
		? `declare module '@soxa-ui/core' {
  ${components.map(([name, value]) => `interface I${name}Views { ${value}: true }`).join('\n')}
 }`
		: ''
	const checks = components
		.map(([name, value]) => {
			const expected = withViews ? `'${value}' | undefined` : 'undefined'
			const props = propsType(adapter, name)
			let event = ''
			if (adapter === 'react' || adapter === 'solid' || adapter === 'svelte') {
				event = `type ${name}Payload = Parameters<NonNullable<${name}Props['onChangeView']>>[0]
    const ${name}Event: Exact<${name}Payload['newValue'], ${expected}> = true
    const ${name}OldEvent: Exact<${name}Payload['oldValue'], ${expected}> = true`
			} else if (adapter === 'angular') {
				event = `type ${name}Payload = NonNullable<Parameters<${name}Props['soChangeView']['emit']>[0]>
    const ${name}Event: Exact<${name}Payload['newValue'], ${expected}> = true`
			}
			return `type ${name}Props = ${props}
   const ${name}View: Exact<${name}Props['view'], ${expected}> = true
   const ${name}Default: ${name}Props['view'] = undefined
   ${withViews ? `const ${name}Own: ${name}Props['view'] = '${value}'` : ''}
   // @ts-expect-error An unrelated theme value must be rejected, not widened to string or any.
   const ${name}Foreign: ${name}Props['view'] = '${withViews ? (name === 'Button' ? 'disclosure' : 'raised') : value}'
   declare const ${name}Model: NonNullable<${name}Props['ctrl']>
   ${name}Model.events.on('change:view', ({newValue, oldValue}) => {
    const newExact: Exact<typeof newValue, ${expected}> = true
    const oldExact: Exact<typeof oldValue, ${expected}> = true
   })
   ${event}`
		})
		.join('\n')
	const source = `import * as ui from '@soxa-ui/${adapter}'
  import '@soxa-ui/core'
  ${adapter === 'svelte' ? "import type { ComponentProps } from 'svelte'" : ''}
  ${declarations}
  type Exact<A, B> = 0 extends (1 & A) ? false : [A] extends [B] ? ([B] extends [A] ? true : false) : false
  ${checks}`
	const options: ts.CompilerOptions = {
		strict: true,
		noEmit: true,
		skipLibCheck: true,
		types: [],
		paths,
		target: ts.ScriptTarget.ESNext,
		module: ts.ModuleKind.ESNext,
		moduleResolution: ts.ModuleResolutionKind.Bundler,
	}
	const host = ts.createCompilerHost(options)
	const getSourceFile = host.getSourceFile.bind(host)
	host.getSourceFile = (name, languageVersion, onError, shouldCreateNewSourceFile) =>
		resolve(name) === entry
			? ts.createSourceFile(name, source, languageVersion, true)
			: getSourceFile(name, languageVersion, onError, shouldCreateNewSourceFile)
	const program = ts.createProgram([entry], options, host)
	return ts
		.getPreEmitDiagnostics(program)
		.map(
			(diagnostic) =>
				ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n') +
				(diagnostic.file && diagnostic.start !== undefined
					? '\n' +
						diagnostic.file.text.split(/\r?\n/)[
							diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start).line
						]
					: ''),
		)
}

describe.each(adapters)('%s published theme views', (adapter) => {
	it('keeps Button and collection views independent in consumer props and callbacks', () => {
		expect(diagnostics(adapter, true)).toEqual([])
	}, 30000)
	it('accepts omitted views without registering a theme', () => {
		expect(diagnostics(adapter, false)).toEqual([])
	}, 30000)
})
