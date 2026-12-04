import { variants as burgVariants } from '../../themes/burg/setup/variants'
import { variants as orenVariants } from '../../themes/oren/setup/variants'
import { describe, expect, it } from 'vitest'
import ts from 'typescript'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = fileURLToPath(new URL('../../../', import.meta.url))

/** Compile each consumer independently: importing Oren must not widen Burg's test. */
function diagnostics(theme: 'oren' | 'burg' | undefined, source: string): string[] {
	const entry = path.join(root, 'variant-consumer.ts')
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

describe('component variant contracts', () => {
	it.each([
		['burg', burgVariants],
		['oren', orenVariants],
	] as const)(
		'matches every concrete model to the %s catalogue',
		(theme, catalogue) => {
			const components = [
				['Accordion', 'accordion'],
				['Alert', 'alert'],
				['Avatar', 'avatar'],
				['Badge', 'badge'],
				['Breadcrumbs', 'breadcrumbs'],
				['Button', 'button'],
				['Calendar', 'calendar'],
				['CheckBox', 'check-box'],
				['CodeBlock', 'code-block'],
				['DateInput', 'date-input'],
				['DatePicker', 'date-picker'],
				['Field', 'field'],
				['FileUpload', 'file-upload'],
				['Input', 'input'],
				['Label', 'label'],
				['ListBox', 'list-box'],
				['Menu', 'menu'],
				['NumberInput', 'number-input'],
				['Pagination', 'pagination'],
				['ProgressLinear', 'progress-linear'],
				['ProgressSpinner', 'progress-spinner'],
				['RadioGroup', 'radio-group'],
				['Rating', 'rating'],
				['Scroller', 'scroller'],
				['Select', 'select'],
				['Skeleton', 'skeleton'],
				['Slider', 'slider'],
				['Stepper', 'stepper'],
				['Switch', 'switch'],
				['Table', 'table'],
				['Tabs', 'tabs'],
				['Tags', 'tags'],
				['Textarea', 'textarea'],
				['Tree', 'tree'],
				['SidebarItem', 'sidebar-item'],
			] as const
			const checks = components
				.map(([name, id]) => {
					const expected =
						catalogue[id].map((value) => JSON.stringify(value)).join(' | ') +
						' | undefined'
					return (
						'const check' +
						name +
						': Exact<InstanceType<typeof core.T' +
						name +
						">['variant'], " +
						expected +
						'> = true;\n' +
						`new core.T${name}().events.on('change:variant', ({ newValue }) => { const exact: Exact<typeof newValue, ${expected}> = true });\n` +
						`new core.T${name}().events.on('change:variant:before', (event) => { const exact: Exact<typeof event.value, ${expected}> = true });`
					)
				})
				.join('\n')
			expect(
				diagnostics(
					theme,
					'import * as core from "@soxa-ui/core";\ntype Exact<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;\n' +
						checks,
				),
			).toEqual([])
		},
		20000,
	)

	it('keeps Burg inputs, model properties and events component-specific', () => {
		expect(
			diagnostics(
				'burg',
				`
   import { TButton, TTabs, TAlert, TProgressSpinner, type IButtonProps, type ITabsProps } from '@soxa-ui/core'
   const button = new TButton({ text: 'Save' })
   button.variant = 'positive'
   // @ts-expect-error Burg has no accent Button.
   button.variant = 'accent'
   const buttonProps: IButtonProps = { variant: 'negative' }
   // @ts-expect-error The same restriction applies to constructor inputs.
   new TButton({ variant: 'caution' })
   const tabs = new TTabs()
   tabs.variant = 'normal'
   // @ts-expect-error Burg Tabs has only normal.
   tabs.variant = 'positive'
   // @ts-expect-error Component props must agree with the model.
   const tabsProps: ITabsProps = { variant: 'negative' }
   tabs.events.on('change:variant', ({ newValue }) => {
    const value: 'normal' | undefined = newValue
   })
   tabs.events.on('change:variant:before', (event) => {
    event.value = 'normal'
    // @ts-expect-error Before handlers cannot introduce unsupported values.
    event.value = 'negative'
   })
   new TAlert({ variant: 'caution' })
   const spinner = new TProgressSpinner()
   spinner.variant = 'positive'
   // @ts-expect-error Spinner also has its own registry.
   spinner.variant = 'accent'
  `,
			),
		).toEqual([])
	}, 20000)

	it('keeps Oren variants available', () => {
		expect(
			diagnostics(
				'oren',
				`
   import { TButton, TTabs, TAlert } from '@soxa-ui/core'
   new TButton({ variant: 'accent' })
   new TTabs({ variant: 'positive' })
   new TAlert({ variant: 'caution' })
  `,
			),
		).toEqual([])
	}, 20000)

	it('does not supply variant values without a theme', () => {
		expect(
			diagnostics(
				undefined,
				`
   import { TButton, TTabs, type TComponentVariant } from '@soxa-ui/core'
   const button = new TButton()
   button.variant = undefined
   // @ts-expect-error normal belongs to a theme, not the library.
   button.variant = 'normal'
   // @ts-expect-error Each registry starts empty.
   new TTabs({ variant: 'normal' })
   type Empty = TComponentVariant extends never ? true : false
   const empty: Empty = true
  `,
			),
		).toEqual([])
	}, 20000)
})
