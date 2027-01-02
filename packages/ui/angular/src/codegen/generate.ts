/**
 * Codegen of the Angular surfaces: for the manifest of every component it
 * writes `generated/<name>.metadata.ts` — the input and output names and the
 * abstract directive `T<Name>Surface` the component extends. AOT needs literal
 * `inputs` and `outputs`, and the strict template — input and output members
 * with types. Both are `declare` fields: no code at runtime. The getter behind
 * an output is the base's: it defines one per output name on a prototype, so a
 * getter costs no generated code per output. AGENTS.md (Angular),
 * «Angular-специфика» and «Генератор: манифесты частей и фасад».
 *
 * The outputs every visual component has — the events and model updates of
 * `ComponentViewDescriptor` — are declared once, by the abstract directive
 * `TViewSurface` of `generated/view.metadata.ts`: Angular merges the outputs of
 * an ancestor into the definition of a descendant, and repeated in every
 * surface the declarations weighed 21 KB of a page of six components
 * (benchmarks/install/angular.md). A surface whose outputs include all of them
 * extends `TViewSurface` and declares only its own: its `<Name>OutputNames`
 * lists them, and the full list is `[...ViewOutputNames, ...<Name>OutputNames]`.
 * The other surfaces — of the rootless components — extend `TComponentBase`
 * and declare all their outputs, as before. The getters of the shared outputs
 * are on the prototype of `TViewSurface`, once per application, those of the
 * own ones — on the prototype of the component's class. The ancestor has no
 * members: the strict template reads an output as a property of the
 * component's class, so the `declare` field of every output stays with the
 * surface, typed by its own descriptor. Inputs are not shared: the check finds
 * the field of an input only among the members of the class whose decorator
 * declared it, and `pluginProps` and `embedded` are typed by each descriptor.
 *
 * A component with facades has one surface for all descriptors: its own inputs
 * and outputs first, of the same name — from the first one. The type of an
 * input is by the descriptor of the component, of an output — by the
 * descriptor whose event map it is.
 *
 * Template node queries (`viewChild`) belong to the surface too, and only for
 * the refs the template of the component has: the base gets the node from
 * `templateNode`. An Angular query copies itself into every view of the
 * template, and a query without a ref is memory on every `@if` block and
 * `@for` iteration. The slot query (`contentChildren`) belongs to the surface
 * as well, and only where the component reads slots: the base gets the
 * templates from `slotTemplates`, and a content query costs every instance.
 *
 * Run: `npm run generate --workspace=@soxa-ui/angular`.
 */

import * as fs from 'node:fs'
import * as path from 'node:path'
import * as prettier from 'prettier'
import { collectManifests } from './collect-manifests'
import { renderSurface, viewOutputNames } from './render-surface'

function readTemplate(file: string | null): string {
	if (file === null) return ''

	return fs
		.readFileSync(path.resolve(import.meta.dirname, '../components', file), 'utf8')
		.replace(/\r\n/g, '\n')
		.replace(/<!--[\s\S]*?-->\s*/g, '')
		.trimStart()
}

// Keep a clear-button click from reaching a containing control or opening its panel.
const CLEAR_CLICK = [
	'protected clearClick(event: Event): void {',
	'event.stopPropagation()',
	'const instance = this.instance()',
	"if (instance && 'clear' in instance && typeof instance.clear === 'function')",
	'instance.clear()',
	'}',
]

const CLOSE_PANEL = [
	'protected close(): void {',
	'const panel = this.instance()',
	"if (panel && 'open' in panel) panel.open = false",
	'}',
]

const SURFACE_METHODS: Readonly<Record<string, readonly string[]>> = {
	input: CLEAR_CLICK,
	popover: CLOSE_PANEL,
	'tabs-item': [
		'protected activate(): void {',
		'const context = this.facade()?.context',
		'if (context) context.adapters.activation.active = true',
		'}',
		'protected close(event: Event): void {',
		'event.stopPropagation()',
		'this.facade()?.context?.adapters.tabs.close()',
		'}',
	],
	'tags-item': [
		'protected close(event: Event): void {',
		'event.stopPropagation()',
		'this.facade()?.context?.adapters.tags.close()',
		'}',
	],
	'radio-group-item': [
		'protected activate(): void {',
		'const context = this.facade()?.context',
		'if (context) context.adapters.activation.active = true',
		'}',
	],
	alert: [
		'protected close(): void {',
		'const alert = this.instance()',
		"if (alert && 'hide' in alert && typeof alert.hide === 'function') alert.hide()",
		'}',
	],
	'date-input': CLEAR_CLICK,
	'date-picker': [...CLEAR_CLICK, ...CLOSE_PANEL],
	'file-upload': ["protected readonly uploadRole = hasIcon('upload') ? 'upload' : 'arrowUpward'"],
	'number-input': CLEAR_CLICK,
	pagination: [
		'protected readonly requestPaginationPage = requestPaginationPage',
		'protected readonly submitPaginationPage = submitPaginationPage',
	],
	stepper: [
		'protected readonly next = () => this.facade()?.next() ?? false',
		'protected readonly previous = () => this.facade()?.previous() ?? false',
	],
	'stepper-item': [
		"protected readonly stepIcon = hasIcon('step') ? 'step' : 'arrowRight'",
		'protected get scope() {',
		'const state = this.state()',
		'const modelState: TStateSnapshot = state',
		'const { value, completed, error } = modelState',
		'return {',
		"value: typeof value === 'string' || typeof value === 'number' ? value : undefined,",
		'number: state.stepper_number,',
		'active: state.active,',
		"completed: typeof completed === 'boolean' ? completed : undefined,",
		"error: typeof error === 'boolean' ? error : undefined,",
		'}',
		'}',
		'protected activate(event: Event) {',
		'const step = this.facade()',
		'if (step && !event.defaultPrevented) step.active = true',
		'}',
	],
	tree: [
		'linkOf(entry: TTreeRenderItem): string | undefined {',
		'return entry.item.branch ? undefined : entry.item.href',
		'}',
	],
}

const SURFACE_IMPORTS: Readonly<Record<string, readonly string[]>> = {
	'file-upload': ["import { hasIcon } from '@soxa-ui/setup'"],
	pagination: ["import { requestPaginationPage, submitPaginationPage } from '@soxa-ui/plugins'"],
	'stepper-item': ["import { hasIcon, type TStateSnapshot } from '@soxa-ui/setup'"],
	tree: ["import type { TTreeRenderItem } from '@soxa-ui/core'"],
}

/** The same layout as `npm run format` gives: otherwise CI would see drift where there is none. */
async function format(content: string, filePath: string): Promise<string> {
	const config = await prettier.resolveConfig(filePath, { editorconfig: true })

	return prettier.format(content, { ...config, filepath: filePath })
}

/**
 * The ancestor of the visual surfaces: its decorator declares the shared
 * outputs, its constructor defines their getters on its own prototype after the
 * base — the base cannot reach the prototype, the runtime does not import
 * `generated/`. The type parameters are those of `TComponentBase`, the
 * constructor has its signature.
 */
function viewSource(outputs: readonly string[]): string {
	return [
		'// Auto-generated by @soxa-ui/angular codegen. DO NOT EDIT.',
		`import { Directive } from '@angular/core'`,
		`import type { IEntity } from '@soxa-ui/core'`,
		`import { TComponentBase, type TRootSpec, type TSetup } from '../adapter/runtime'`,
		'',
		`export const ViewOutputNames = ${JSON.stringify(outputs)} as const`,
		'',
		'@Directive({ outputs: [...ViewOutputNames] })',
		'export abstract class TViewSurface<',
		'TInstance extends IEntity,',
		'TFacade = unknown,',
		'TOutputs = unknown,',
		'TOwnerFacade = unknown,',
		'> extends TComponentBase<TInstance, TFacade, TOutputs, TOwnerFacade> {',
		'constructor(',
		'inputNames: readonly string[],',
		'outputNames: readonly string[],',
		'setup: TSetup<TInstance, TFacade, TOutputs, TOwnerFacade>,',
		'spec?: TRootSpec,',
		') {',
		'super(inputNames, outputNames, setup, spec)',
		'TComponentBase._defineOutputs(TViewSurface.prototype, ViewOutputNames)',
		'}',
		'}',
		'',
	].join('\n')
}

async function generate(): Promise<void> {
	const manifests = await collectManifests()
	const generatedDir = path.resolve(import.meta.dirname, '../generated')
	// The outputs every visual component has: those of `ComponentViewDescriptor`,
	// the ancestor of every visual descriptor
	const viewPath = path.join(generatedDir, 'view.metadata.ts')

	fs.mkdirSync(generatedDir, { recursive: true })
	fs.writeFileSync(viewPath, await format(viewSource(viewOutputNames()), viewPath))

	for (const manifest of manifests) {
		const { name, folder, refs, slots } = manifest
		const content = renderSurface(
			{
				name,
				descriptor: manifest.descriptor(),
				facade: manifest.facade?.(),
				ownerFacade: manifest.ownerFacade?.(),
				manifestImport: `../components/${folder}/manifest`,
				refs,
				slots,
			},
			{
				runtimeImport: '../adapter/runtime',
				booleanImport: '../adapter/runtime/boolean-input',
				viewImport: './view.metadata',
				extraImports: SURFACE_IMPORTS[name],
				methods: SURFACE_METHODS[name],
				componentPropTypes: true,
			},
		)

		const filePath = path.join(generatedDir, `${name}.metadata.ts`)

		fs.writeFileSync(filePath, await format(content, filePath))
	}

	const templates = [
		['buttonTemplate', 'button/button.component.html'],
		['virtualTemplate', null],
		['splitterHandleTemplate', 'splitter/handle/splitter-handle.component.html'],
		['splitterPanelTemplate', 'splitter/panel/splitter-panel.component.html'],
		['splitterTemplate', 'splitter/splitter.component.html'],
		['sidebarItemTemplate', 'sidebar/item/sidebar-item.component.html'],
		['sidebarTemplate', 'sidebar/sidebar.component.html'],
		['scrollerTemplate', 'scroller/scroller.component.html'],
		['codeBlockTemplate', 'code-block/code-block.component.html'],
		['avatarGroupTemplate', 'avatar/group/avatar-group.component.html'],
		['avatarTemplate', 'avatar/avatar.component.html'],
		['alertTemplate', 'alert/alert.component.html'],
		['separatorTemplate', null],
		['skeletonTemplate', 'skeleton/skeleton.component.html'],
		['progressSpinnerTemplate', 'progress-spinner/progress-spinner.component.html'],
		['progressLinearTemplate', 'progress-linear/progress-linear.component.html'],
		['fileUploadTemplate', 'file-upload/file-upload.component.html'],
		['ratingTemplate', 'rating/rating.component.html'],
		['sliderTemplate', 'slider/slider.component.html'],
		['sliderItemTemplate', 'slider/item/slider-item.component.html'],
		['numberInputTemplate', 'number-input/number-input.component.html'],
		['pinInputTemplate', 'pin-input/pin-input.component.html'],
		['dateInputTemplate', 'date-input/date-input.component.html'],
		['labelTemplate', 'label/label.component.html'],
		['fieldTemplate', 'field/field.component.html'],
		['inputTemplate', 'input/input.component.html'],
		['textareaTemplate', 'textarea/textarea.component.html'],
		['checkBoxTemplate', 'check-box/check-box.component.html'],
		['switchTemplate', 'switch/switch.component.html'],
		['toggleButtonTemplate', 'toggle-button/toggle-button.component.html'],
		['badgeTemplate', 'badge/badge.component.html'],
		['iconTemplate', null],
		['frameTemplate', 'frame/frame.component.html'],
		['popoverTemplate', 'popover/popover.component.html'],
		['tooltipTemplate', 'tooltip/tooltip.component.html'],
		['dialogTemplate', 'dialog/dialog.component.html'],
		['drawerTemplate', 'drawer/drawer.component.html'],
		['tabsTemplate', 'tabs/tabs.component.html'],
		['tabsItemTemplate', 'tabs/item/tabs-item.component.html'],
		['tabsContentTemplate', 'tabs/content/tabs-content.component.html'],
		['listBoxTemplate', 'list-box/list-box.component.html'],
		['listBoxItemTemplate', 'list-box/item/list-box-item.component.html'],
		['listBoxGroupTemplate', 'list-box/group/list-box-group.component.html'],
		['listBoxSeparatorTemplate', null],
		['menuTemplate', 'menu/menu-trigger.component.html', 'menu/menu.component.html'],
		['menuPanelTemplate', 'menu/menu.component.html'],
		['menuItemTemplate', 'menu/item/menu-item.component.html'],
		['menuCheckboxItemTemplate', 'menu/checkbox-item/menu-checkbox-item.component.html'],
		['menuRadioItemTemplate', 'menu/radio-item/menu-radio-item.component.html'],
		['menuSubmenuTemplate', 'menu/submenu/menu-submenu.component.html'],
		['menuPopoverItemTemplate', 'menu/popover-item/menu-popover-item.component.html'],
		['menuGroupTemplate', 'menu/group/menu-group.component.html'],
		['menuRadioGroupTemplate', 'menu/radio-group/menu-radio-group.component.html'],
		['menuSeparatorTemplate', null],
		['tagsTemplate', 'tags/tags.component.html'],
		['tagsItemTemplate', 'tags/item/tags-item.component.html'],
		['radioGroupTemplate', 'radio-group/radio-group.component.html'],
		['alertDialogTemplate', 'alert-dialog/alert-dialog.component.html'],
		['datePickerTemplate', 'date-picker/date-picker.component.html'],
		['guideTemplate', 'guide/guide.component.html'],
		['stepperTemplate', 'stepper/stepper.component.html'],
		['stepperItemTemplate', 'stepper/item/stepper-item.component.html'],
		['stepperContentTemplate', 'stepper/content/stepper-content.component.html'],
		['toastsTemplate', 'toasts/toasts.component.html'],
		['treeTemplate', 'tree/tree.component.html'],
		['breadcrumbsTemplate', 'breadcrumbs/breadcrumbs.component.html'],
		['breadcrumbsItemTemplate', 'breadcrumbs/item/breadcrumbs-item.component.html'],
		['calendarTemplate', 'calendar/calendar.component.html'],
		['calendarItemTemplate', 'calendar/item/calendar-item.component.html'],
		['paginationTemplate', 'pagination/pagination.component.html'],
		['toggleGroupTemplate', 'toggle-group/toggle-group.component.html'],
		['toggleGroupItemTemplate', 'toggle-group/item/toggle-group-item.component.html'],
		['radioGroupItemTemplate', 'radio-group/item/radio-group-item.component.html'],
		['selectTemplate', 'select/select.component.html'],
		['selectItemTemplate', 'select/item/select-item.component.html'],
		['selectGroupTemplate', 'select/group/select-group.component.html'],
		['selectSeparatorTemplate', null],
		['tableTemplate', 'table/table.component.html'],
		['tableColumnTemplate', 'table/column/table-column.component.html'],
		['tableRowTemplate', 'table/row/table-row.component.html'],
		['accordionTemplate', 'accordion/accordion.component.html'],
		['accordionItemTemplate', 'accordion/item/accordion-item.component.html'],
	] as const
	const templatePath = path.join(generatedDir, 'authoring-templates.ts')
	const templateSource = [
		'// Auto-generated from component HTML by the Angular generator. DO NOT EDIT.',
		...templates.map(([name, ...files]) => {
			// Join fragments before emitting the literal to preserve the published declaration.
			const html = files.map(readTemplate).join('')

			return `export const ${name} = ${JSON.stringify(html)}`
		}),
	].join('\n')
	fs.writeFileSync(templatePath, await format(templateSource, templatePath))

	console.log(`${manifests.length + 2} files generated.`)
}

generate().catch((err) => {
	console.error(err)
	process.exit(1)
})
