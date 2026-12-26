import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import * as ts from 'typescript'
import { describe, expect, it } from 'vitest'

const ROOT = resolve(__dirname, '../../..')
const COMPONENTS = [
	'Scroller',
	'Sidebar',
	'SidebarItem',
	'Splitter',
	'SplitterPanel',
	'SplitterHandle',
	'Virtual',
	'Alert',
	'Avatar',
	'AvatarGroup',
	'CodeBlock',
	'Field',
	'Label',
	'DateInput',
	'NumberInput',
	'PinInput',
	'Slider',
	'SliderItem',
	'Rating',
	'FileUpload',
	'ProgressLinear',
	'ProgressSpinner',
	'Skeleton',
	'Separator',
	'Button',
	'Accordion',
	'AccordionItem',
	'Input',
	'Textarea',
	'CheckBox',
	'Switch',
	'ToggleButton',
	'Badge',
	'Icon',
	'Frame',
	'Popover',
	'Tooltip',
	'Dialog',
	'Drawer',
	'Tabs',
	'TabsItem',
	'TabsContent',
	'ListBox',
	'ListBoxItem',
	'ListBoxGroup',
	'ListBoxSeparator',
	'Menu',
	'MenuItem',
	'MenuCheckboxItem',
	'MenuRadioItem',
	'MenuSubmenu',
	'MenuPopoverItem',
	'MenuGroup',
	'MenuRadioGroup',
	'MenuSeparator',
	'Tags',
	'TagsItem',
	'RadioGroup',
	'RadioGroupItem',
	'Select',
	'SelectItem',
	'SelectGroup',
	'SelectSeparator',
	'Table',
	'TableColumn',
	'TableRow',
	'Breadcrumbs',
	'BreadcrumbsItem',
	'Calendar',
	'CalendarItem',
	'Pagination',
	'ToggleGroup',
	'ToggleGroupItem',
	'Stepper',
	'StepperItem',
	'StepperContent',
	'Toasts',
	'Tree',
	'AlertDialog',
	'DatePicker',
	'Guide',
]
const COLLECTION_OWNERS = [
	'Accordion',
	'Tabs',
	'ListBox',
	'Menu',
	'MenuSubmenu',
	'Tags',
	'RadioGroup',
	'Select',
	'Table',
	'Breadcrumbs',
	'Calendar',
	'Pagination',
	'ToggleGroup',
	'Slider',
	'Stepper',
	'Toasts',
	'Tree',
]
const COLLECTION_PATHS: Readonly<Record<string, string>> = {
	Accordion: 'accordion',
	Tabs: 'tabs',
	ListBox: 'list-box',
	Menu: 'menu',
	MenuSubmenu: 'menu/submenu',
	Tags: 'tags',
	RadioGroup: 'radio-group',
	Select: 'select',
	Table: 'table',
	Breadcrumbs: 'breadcrumbs',
	Calendar: 'calendar',
	Pagination: 'pagination',
	ToggleGroup: 'toggle-group',
	Stepper: 'stepper',
	Slider: 'slider',
	Toasts: 'toasts',
	Tree: 'tree',
}

type TAdapter = {
	readonly name: string
	readonly expected: (name: string) => readonly string[]
}

const ADAPTERS: readonly TAdapter[] = [
	{
		name: 'vue',
		expected: (name) => [
			`Base${name}`,
			`props${name}`,
			`emits${name}`,
			`${name}Props`,
			`Setup${name}`,
			`useSetup${name}`,
			`${name}Template`,
		],
	},
	{
		name: 'react',
		expected: (name) => [`${name}Props`, `useSetup${name}`, `render${name}`, `T${name}Binding`],
	},
	{
		name: 'solid',
		expected: (name) => [`${name}Props`, `setup${name}`, `render${name}`, `T${name}Binding`],
	},
	{
		name: 'svelte',
		expected: (name) => [`${name}Props`, `setup${name}`, `T${name}Binding`, `${name}Template`],
	},
	{
		name: 'angular',
		expected: (name) => [
			`T${name}Surface`,
			`setup${name}`,
			`${name[0].toLowerCase()}${name.slice(1)}Template`,
		],
	},
	{
		name: 'webc',
		expected: (name) => [`setup${name}`, `${name[0].toLowerCase()}${name.slice(1)}Template`],
	},
]

const PILOT_PRESENTATION: Readonly<Record<string, string>> = {
	vue: 'ButtonTemplate',
	react: 'renderButton',
	solid: 'renderButton',
	svelte: 'ButtonTemplate',
	angular: 'buttonTemplate',
	webc: 'buttonTemplate',
}
const PILOT_SETUP: Readonly<Record<string, string>> = {
	vue: 'SetupButton',
	react: 'useSetupButton',
	solid: 'setupButton',
	svelte: 'setupButton',
	angular: 'setupButton',
	webc: 'setupButton',
}

function exportedNames(adapter: string): Set<string> {
	const file = resolve(ROOT, `packages/ui/${adapter}/src/authoring.ts`)
	const source = ts.createSourceFile(
		file,
		readFileSync(file, 'utf-8'),
		ts.ScriptTarget.Latest,
		true,
		ts.ScriptKind.TS,
	)
	const names = new Set<string>()

	for (const statement of source.statements) {
		if (!ts.isExportDeclaration(statement) || !statement.exportClause) continue
		if (!ts.isNamedExports(statement.exportClause)) continue

		for (const specifier of statement.exportClause.elements) {
			names.add(specifier.name.text)
		}
	}

	return names
}

function ownerSetup(adapter: string, owner: string): string {
	return readFileSync(
		resolve(
			ROOT,
			`packages/ui/${adapter}/src/components/${COLLECTION_PATHS[owner]}/setup.component.ts`,
		),
		'utf-8',
	)
}

describe('authoring layer symmetry', () => {
	describe.each(ADAPTERS)('$name', ({ name, expected }) => {
		const names = exportedNames(name)

		it('parses the existing Button authoring layer', () => {
			expect(names.has(PILOT_PRESENTATION[name])).toBe(true)
			expect(names.has(PILOT_SETUP[name])).toBe(true)
		})

		it.each(COMPONENTS)('%s exports every authoring layer', (component) => {
			const missing = expected(component).filter((exportName) => !names.has(exportName))

			expect(
				missing,
				`packages/ui/${name}/src/authoring.ts is missing ${component} authoring exports`,
			).toEqual([])
		})
	})

	describe.each(ADAPTERS)('$name collection setup options', ({ name }) => {
		it.each(COLLECTION_OWNERS)('%s installs custom adapter extensions', (owner) => {
			const source = ownerSetup(name, owner)

			expect(source).toContain('ICollectionAdapterSetupOptions')
			expect(source).toContain('installCollectionAdapterExtensions')
		})
	})
})
