import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { JSDOM } from 'jsdom'

const dom = new JSDOM('<!doctype html><body></body>', {
	url: 'http://localhost/',
	pretendToBeVisual: true,
})
for (const name of Object.getOwnPropertyNames(dom.window)) {
	if (
		!(name in globalThis) ||
		/^(Event|CustomEvent|EventTarget|AbortController|AbortSignal)$/.test(name)
	) {
		Object.defineProperty(globalThis, name, {
			configurable: true,
			writable: true,
			value: dom.window[name],
		})
	}
}

await import('@angular/compiler')
const { Component, createComponent, provideZonelessChangeDetection, signal } =
	await import('@angular/core')
const { createApplication } = await import('@angular/platform-browser')
const { NgTemplateOutlet } = await import('@angular/common')
const { AccordionCollectionDescriptor, AccordionDescriptor, ButtonDescriptor } =
	await import('@soxa-ui/setup')
const primary = await import('@soxa-ui/angular')
const authoring = await import('@soxa-ui/angular/authoring')

for (const name of [
	'TAccordionItemSurface',
	'TAccordionSurface',
	'TBadgeSurface',
	'TButtonSurface',
	'TCheckBoxSurface',
	'TComponentBase',
	'TIconSurface',
	'TInputSurface',
	'TFrameSurface',
	'TPopoverSurface',
	'TTooltipSurface',
	'TDialogSurface',
	'TDrawerSurface',
	'TListBoxGroupSurface',
	'TListBoxItemSurface',
	'TListBoxSeparatorSurface',
	'TListBoxSurface',
	'TMenuCheckboxItemSurface',
	'TMenuGroupSurface',
	'TMenuItemSurface',
	'TMenuPopoverItemSurface',
	'TMenuRadioGroupSurface',
	'TMenuRadioItemSurface',
	'TMenuSeparatorSurface',
	'TMenuSubmenuSurface',
	'TMenuSurface',
	'TRadioGroupItemSurface',
	'TRadioGroupSurface',
	'TAlertDialogSurface',
	'TDatePickerSurface',
	'TGuideSurface',
	'TStepperSurface',
	'TStepperItemSurface',
	'TSliderItemSurface',
	'TStepperContentSurface',
	'TToastsSurface',
	'TTreeSurface',
	'TBreadcrumbsSurface',
	'TBreadcrumbsItemSurface',
	'TCalendarSurface',
	'TCalendarItemSurface',
	'TPaginationSurface',
	'TToggleGroupSurface',
	'TToggleGroupItemSurface',
	'TSelectGroupSurface',
	'TSelectItemSurface',
	'TSelectSeparatorSurface',
	'TSelectSurface',
	'TSwitchSurface',
	'TTableColumnSurface',
	'TTableRowSurface',
	'TTableSurface',
	'TTabsContentSurface',
	'TTabsItemSurface',
	'TTabsSurface',
	'TTagsItemSurface',
	'TTagsSurface',
	'TTextareaSurface',
	'TToggleButtonSurface',
	'accordionItemTemplate',
	'accordionTemplate',
	'badgeTemplate',
	'buttonTemplate',
	'virtualTemplate',
	'setupVirtual',
	'TVirtualSurface',
	'splitterHandleTemplate',
	'setupSplitterHandle',
	'TSplitterHandleSurface',
	'splitterPanelTemplate',
	'setupSplitterPanel',
	'TSplitterPanelSurface',
	'splitterTemplate',
	'setupSplitter',
	'TSplitterSurface',
	'sidebarItemTemplate',
	'setupSidebarItem',
	'TSidebarItemSurface',
	'sidebarTemplate',
	'setupSidebar',
	'TSidebarSurface',
	'scrollerTemplate',
	'setupScroller',
	'TScrollerSurface',
	'codeBlockTemplate',
	'setupCodeBlock',
	'TCodeBlockSurface',
	'avatarGroupTemplate',
	'setupAvatarGroup',
	'TAvatarGroupSurface',
	'avatarTemplate',
	'setupAvatar',
	'TAvatarSurface',
	'alertTemplate',
	'setupAlert',
	'TAlertSurface',
	'separatorTemplate',
	'setupSeparator',
	'TSeparatorSurface',
	'skeletonTemplate',
	'setupSkeleton',
	'TSkeletonSurface',
	'progressSpinnerTemplate',
	'setupProgressSpinner',
	'TProgressSpinnerSurface',
	'progressLinearTemplate',
	'setupProgressLinear',
	'TProgressLinearSurface',
	'fileUploadTemplate',
	'setupFileUpload',
	'TFileUploadSurface',
	'ratingTemplate',
	'setupRating',
	'TRatingSurface',
	'sliderTemplate',
	'setupSlider',
	'TSliderSurface',
	'pinInputTemplate',
	'setupPinInput',
	'TPinInputSurface',
	'numberInputTemplate',
	'setupNumberInput',
	'TNumberInputSurface',
	'dateInputTemplate',
	'setupDateInput',
	'TDateInputSurface',
	'labelTemplate',
	'setupLabel',
	'TLabelSurface',
	'fieldTemplate',
	'setupField',
	'TFieldSurface',
	'BackdropDirective',
	'FieldTextDirective',
	'alertDialogRootSpec',
	'datePickerRootSpec',
	'guideRootSpec',
	'checkBoxTemplate',
	'createAngularAdapterContext',
	'iconTemplate',
	'inputTemplate',
	'frameTemplate',
	'popoverTemplate',
	'tooltipTemplate',
	'dialogTemplate',
	'drawerTemplate',
	'joinBindings',
	'listBoxGroupTemplate',
	'listBoxItemTemplate',
	'listBoxSeparatorTemplate',
	'listBoxTemplate',
	'menuCheckboxItemTemplate',
	'menuGroupTemplate',
	'menuItemTemplate',
	'menuPopoverItemTemplate',
	'menuRadioGroupTemplate',
	'menuRadioItemTemplate',
	'menuSeparatorTemplate',
	'menuSubmenuTemplate',
	'menuTemplate',
	'provideElevator',
	'radioGroupItemTemplate',
	'radioGroupTemplate',
	'alertDialogTemplate',
	'datePickerTemplate',
	'guideTemplate',
	'stepperTemplate',
	'stepperItemTemplate',
	'sliderItemTemplate',
	'stepperContentTemplate',
	'toastsTemplate',
	'toastsTemplateImports',
	'treeTemplate',
	'treeTemplateImports',
	'breadcrumbsTemplate',
	'breadcrumbsItemTemplate',
	'breadcrumbsItemTemplateImports',
	'calendarTemplate',
	'calendarItemTemplate',
	'paginationTemplate',
	'paginationTemplateImports',
	'toggleGroupTemplate',
	'toggleGroupItemTemplate',
	'selectGroupTemplate',
	'selectItemTemplate',
	'selectSeparatorTemplate',
	'selectTemplate',
	'setupAccordion',
	'setupAccordionItem',
	'setupBadge',
	'setupButton',
	'setupCheckBox',
	'setupIcon',
	'setupInput',
	'setupFrame',
	'setupPopover',
	'setupTooltip',
	'setupDialog',
	'setupDrawer',
	'setupListBox',
	'setupListBoxGroup',
	'setupListBoxItem',
	'setupListBoxSeparator',
	'setupMenu',
	'setupMenuCheckboxItem',
	'setupMenuGroup',
	'setupMenuItem',
	'setupMenuPopoverItem',
	'setupMenuRadioGroup',
	'setupMenuRadioItem',
	'setupMenuSeparator',
	'setupMenuSubmenu',
	'setupRadioGroup',
	'setupAlertDialog',
	'setupDatePicker',
	'setupGuide',
	'setupStepper',
	'setupStepperItem',
	'setupSliderItem',
	'setupStepperContent',
	'setupToasts',
	'setupTree',
	'setupBreadcrumbs',
	'setupBreadcrumbsItem',
	'setupCalendar',
	'setupCalendarItem',
	'setupPagination',
	'setupToggleGroup',
	'setupToggleGroupItem',
	'setupRadioGroupItem',
	'setupSelect',
	'setupSelectGroup',
	'setupSelectItem',
	'setupSelectSeparator',
	'setupSwitch',
	'setupTable',
	'setupTableColumn',
	'setupTableRow',
	'setupTabs',
	'setupTabsContent',
	'setupTabsItem',
	'setupTags',
	'setupTagsItem',
	'setupTextarea',
	'setupToggleButton',
	'switchTemplate',
	'tableColumnTemplate',
	'tableRowTemplate',
	'tableTemplate',
	'tabsContentTemplate',
	'tabsItemTemplate',
	'tabsTemplate',
	'tagsItemTemplate',
	'tagsTemplate',
	'textareaTemplate',
	'toggleButtonTemplate',
	'useAdapter',
	'useCollectionAdapter',
]) {
	assert.equal(authoring[name], primary['ɵ' + name], name)
}
assert.equal(authoring.TViewSurface, primary['\u0275TViewSurface'])
assert.equal(authoring.ValueAccessorDirective, primary['\u0275ValueAccessorDirective'])
assert.equal(authoring.SlotDirective, primary.SlotDirective)
assert.equal(authoring.booleanInput, primary['\u0275booleanInput'])
assert.equal(authoring.ɵSubtreeDirective, primary.ɵSubtreeDirective)

class AuthoredButton extends authoring.TButtonSurface {
	constructor() {
		super(
			(ctrl, props) =>
				authoring.useAdapter(
					authoring.createAngularAdapterContext(ButtonDescriptor(), { ctrl, props }),
				),
			{ strategy: 'host' },
		)
	}
}
Component({
	selector: 'button[authored-button]',
	imports: [NgTemplateOutlet],
	template: `
 @if (slot('default'); as content) {
  <ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ text: state().text }" />
 } @else { {{ state().text }} }
`,
})(AuthoredButton)

class Host {
	text = signal('Initial')
	presses = 0
}
Component({
	selector: 'authoring-probe',
	imports: [AuthoredButton, primary.SlotDirective],
	template: `
 <button authored-button [text]="text()" (soActionPress)="presses = presses + 1">
  <ng-template slot="default" let-text="text"><strong>{{ text }}</strong></ng-template>
 </button>
`,
})(Host)

const app = await createApplication({ providers: [provideZonelessChangeDetection()] })
try {
	const host = document.createElement('authoring-probe')
	document.body.append(host)
	const component = createComponent(Host, {
		hostElement: host,
		environmentInjector: app.injector,
	})
	app.attachView(component.hostView)
	component.changeDetectorRef.detectChanges()
	await app.whenStable()
	await new Promise((resolve) => dom.window.requestAnimationFrame(resolve))
	assert.equal(host.querySelector('strong')?.textContent, 'Initial')
	component.instance.text.set('Updated')
	component.changeDetectorRef.detectChanges()
	await app.whenStable()
	assert.equal(host.querySelectorAll('strong').length, 1)
	assert.equal(host.querySelector('strong').textContent, 'Updated')
	host.querySelector('button').click()
	assert.equal(component.instance.presses, 1)
	component.destroy()
	host.querySelector('button').click()
	assert.equal(component.instance.presses, 1)
	host.remove()
} finally {
	app.destroy()
}

/** Builds a separate component against built package exports with strict AOT templates. */
async function buildGeneratedConsumer() {
	const directory = mkdtempSync(join(import.meta.dirname, '.angular-authoring-'))
	const require = createRequire(import.meta.url)
	const compilerRoot = dirname(require.resolve('@angular/compiler-cli/package.json'))
	const manifestImport = './manifest.js'
	const surface = authoring.generateAngularSurface({
		name: 'generated-button',
		descriptor: ButtonDescriptor(),
		manifestImport,
		slots: true,
	})

	try {
		writeFileSync(join(directory, 'surface.ts'), surface)
		writeFileSync(
			join(directory, 'collection-surface.ts'),
			authoring.generateAngularSurface({
				name: 'generated-accordion',
				descriptor: AccordionDescriptor(),
				facade: AccordionCollectionDescriptor(),
				manifestImport: './collection-manifest.js',
				refs: ['root'],
			}),
		)
		writeFileSync(
			join(directory, 'collection-manifest.ts'),
			"export { AccordionDescriptor as descriptor, AccordionCollectionDescriptor as facade } from '@soxa-ui/setup'",
		)
		writeFileSync(
			join(directory, 'manifest.ts'),
			`export { ButtonDescriptor as descriptor } from '@soxa-ui/setup'`,
		)
		writeFileSync(
			join(directory, 'consumer.ts'),
			`
import { Component, signal } from '@angular/core'
import { NgTemplateOutlet } from '@angular/common'
import type { IButton } from '@soxa-ui/core'
import { SlotDirective, setupButton } from '@soxa-ui/angular/authoring'
import { TGeneratedButtonSurface } from './surface.js'

@Component({
	selector: 'button[generated-button]',
	imports: [NgTemplateOutlet],
	template: \`<ng-container [ngTemplateOutlet]="slot(\'default\') ?? null" [ngTemplateOutletContext]="{ text: state().text }" />\`,
})
class GeneratedButton extends TGeneratedButtonSurface<IButton> {
	constructor() {
		super(setupButton, { strategy: 'host' })
	}
}

@Component({
	selector: 'generated-probe',
	imports: [GeneratedButton, SlotDirective],
	template: \`
		<button generated-button [text]="text()" [disabled]="disabled()" (soActionPress)="presses = presses + 1">
			<ng-template slot="default" let-text="text"><strong>{{ text }}</strong></ng-template>
		</button>
		<button generated-button disabled></button>
	\`,
})
export class GeneratedHost {
	readonly text = signal('Initial')
	readonly disabled = signal(false)
	presses = 0
}
			`,
		)
		writeFileSync(
			join(directory, 'tsconfig.json'),
			JSON.stringify({
				compilerOptions: {
					module: 'NodeNext',
					target: 'ES2022',
					strict: true,
					experimentalDecorators: true,
					skipLibCheck: true,
					types: [],
				},
				angularCompilerOptions: { strictTemplates: true },
				files: ['consumer.ts', 'collection-surface.ts'],
			}),
		)

		execFileSync(
			process.execPath,
			[
				resolve(compilerRoot, 'bundles/src/bin/ngc.js'),
				'-p',
				join(directory, 'tsconfig.json'),
			],
			{ encoding: 'utf8' },
		)

		return await import(pathToFileURL(join(directory, 'consumer.js')).href)
	} finally {
		for (const file of readdirSync(directory)) unlinkSync(join(directory, file))
		rmdirSync(directory)
	}
}

const { GeneratedHost } = await buildGeneratedConsumer()
const consumerApp = await createApplication({ providers: [provideZonelessChangeDetection()] })
try {
	const host = document.createElement('generated-probe')
	document.body.append(host)
	const component = createComponent(GeneratedHost, {
		hostElement: host,
		environmentInjector: consumerApp.injector,
	})
	consumerApp.attachView(component.hostView)
	component.changeDetectorRef.detectChanges()
	await consumerApp.whenStable()

	const [button, disabled] = host.querySelectorAll('button')
	const slot = button.querySelector('strong')
	assert.equal(slot.textContent, 'Initial')
	assert.equal(button.disabled, false)
	assert.equal(disabled.disabled, true)
	button.click()
	assert.equal(component.instance.presses, 1)

	component.instance.text.set('Updated')
	component.instance.disabled.set(true)
	component.changeDetectorRef.detectChanges()
	await consumerApp.whenStable()

	assert.equal(button.querySelector('strong'), slot)
	assert.equal(slot.textContent, 'Updated')
	assert.equal(button.disabled, true)
	component.destroy()
	host.remove()
} finally {
	consumerApp.destroy()
	dom.window.close()
}
