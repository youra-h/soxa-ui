import { views as burgViews } from '../../themes/burg/setup/views'
import { views as orenViews } from '../../themes/oren/setup/views'
import { describe, expect, it } from 'vitest'
import ts from 'typescript'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = fileURLToPath(new URL('../../../', import.meta.url))

/** Compile each consumer independently: importing Oren must not widen Burg's test. */
function diagnostics(theme: 'oren' | 'burg' | undefined, source: string): string[] {
	const entry = path.join(root, 'view-consumer.ts')
	const options: ts.CompilerOptions = {
		target: ts.ScriptTarget.ESNext,
		module: ts.ModuleKind.ESNext,
		moduleResolution: ts.ModuleResolutionKind.Bundler,
		strict: true,
		noEmit: true,
		skipLibCheck: true,
		types: [],
		paths: {
			'@soxa-ui/core': [path.join(root, 'packages/core/src/index.ts')],
			'@soxa-ui/setup': [path.join(root, 'packages/setup/index.ts')],
			'@soxa-ui/plugins': [path.join(root, 'packages/plugins/src/index.ts')],
			'@soxa-ui/theme-base/setup': [path.join(root, 'packages/themes/base/setup/index.ts')],
			...Object.fromEntries(
				['oren', 'burg'].flatMap((name) => [
					[
						'@soxa-ui/theme-' + name + '/views',
						[path.join(root, 'packages/themes/' + name + '/setup/views.ts')],
					],
					[
						'@soxa-ui/theme-' + name + '/variants',
						[path.join(root, 'packages/themes/' + name + '/setup/variants.ts')],
					],
					[
						'@soxa-ui/theme-' + name,
						[path.join(root, 'packages/themes/' + name + '/index.d.ts')],
					],
					[
						'@soxa-ui/theme-' + name + '/setup',
						[path.join(root, 'packages/themes/' + name + '/setup/index.ts')],
					],
				]),
			),
		},
	}
	const host = ts.createCompilerHost(options)
	const getSourceFile = host.getSourceFile.bind(host)
	host.getSourceFile = (name, languageVersion, onError, shouldCreateNewSourceFile) =>
		path.resolve(name) === path.resolve(entry)
			? ts.createSourceFile(
					name,
					(theme ? 'import "@soxa-ui/theme-' + theme + '";\n' : '') + source,
					languageVersion,
					true,
				)
			: getSourceFile(name, languageVersion, onError, shouldCreateNewSourceFile)
	const program = ts.createProgram([entry], options, host)
	return ts
		.getPreEmitDiagnostics(program)
		.map(
			(diagnostic) =>
				(diagnostic.file && diagnostic.start !== undefined
					? diagnostic.file.text.split(/\r?\n/)[
							diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start).line
						] + ': '
					: '') + ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'),
		)
}

const components = [
	['Accordion', 'accordion'],
	['Alert', 'alert'],
	['Badge', 'badge'],
	['Button', 'button'],
	['ToggleButton', 'toggle-button'],
	['ToggleGroup', 'toggle-group'],
	['ItemRow', 'item-row'],
	['CheckBox', 'check-box'],
	['ListBox', 'list-box'],
	['RadioGroup', 'radio-group'],
	['Splitter', 'splitter'],
	['Tabs', 'tabs'],
	['Tags', 'tags'],
	['Toasts', 'toasts'],
	['ToastsItem', 'toasts-item'],
] as const
const exact = 'type Exact<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;'

describe('component view contracts', () => {
	it.each([
		['oren', orenViews],
		['burg', burgViews],
	] as const)(
		'matches all %s model properties and events to its catalogue',
		(theme, views) => {
			const checks = components
				.map(([name, id]) => {
					const values =
						views[id].map((value) => JSON.stringify(value)).join(' | ') + ' | undefined'
					return (
						'const check' +
						name +
						': Exact<core.T' +
						name +
						'["view"], ' +
						values +
						'> = true;\n' +
						'new core.T' +
						name +
						'().events.on("change:view", ({newValue}) => { const check: Exact<typeof newValue, ' +
						values +
						'> = true });'
					)
				})
				.join('\n')
			expect(
				diagnostics(theme, 'import * as core from "@soxa-ui/core";\n' + exact + checks),
			).toEqual([])
		},
		20000,
	)

	it('accepts distinct custom views for collections without widening Button', () => {
		expect(
			diagnostics(
				undefined,
				`
   import { TButton, TAccordion, TListBox, TTags, type IAccordionProps, type IListBoxProps, type ITagsProps } from '@soxa-ui/core'
   declare module '@soxa-ui/core' {
    interface IButtonViews { raised: true }
    interface IAccordionViews { disclosure: true }
    interface IListBoxViews { striped: true }
    interface ITagsViews { chips: true }
   }
   const button = new TButton({ view: 'raised' })
   const accordion = new TAccordion({ view: 'disclosure' })
   const list = new TListBox({ view: 'striped' })
   const tags = new TTags({ view: 'chips' })
   const props: [IAccordionProps, IListBoxProps, ITagsProps] = [{view:'disclosure'}, {view:'striped'}, {view:'chips'}]
   // @ts-expect-error Button does not inherit Accordion's views.
   button.view = 'disclosure'
   // @ts-expect-error Accordion does not inherit Button's views.
   accordion.view = 'raised'
   // @ts-expect-error Lists and tags have separate registries.
   list.view = tags.view
   accordion.events.on('change:view', ({newValue}) => { const view: 'disclosure' | undefined = newValue })
   list.events.on('change:view', ({newValue}) => { const view: 'striped' | undefined = newValue })
   tags.events.on('change:view', ({newValue}) => { const view: 'chips' | undefined = newValue })
  `,
			),
		).toEqual([])
	}, 20000)

	it('allows a theme to declare no views and retain the CSS default', () => {
		expect(
			diagnostics(
				undefined,
				'import * as core from "@soxa-ui/core";\n' +
					exact +
					components
						.filter(([name]) => name !== 'Splitter')
						.map(
							([name]) =>
								'const check' +
								name +
								': Exact<core.T' +
								name +
								'["view"], undefined> = true; new core.T' +
								name +
								'();',
						)
						.join('\n') +
					`
   // @ts-expect-error No theme declared a named view.
   new core.TButton({view: 'filled'})
   new core.TSplitter({view:'none'})
  `,
			),
		).toEqual([])
	}, 20000)
})
