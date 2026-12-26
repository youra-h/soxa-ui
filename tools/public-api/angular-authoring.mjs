import assert from 'node:assert/strict'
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
const { ButtonDescriptor } = await import('@soxa-ui/setup')
const primary = await import('../../packages/ui/angular/dist/fesm2022/soxa-ui-angular.mjs')
const authoring =
	await import('../../packages/ui/angular/dist/fesm2022/soxa-ui-angular-authoring.mjs')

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
	dom.window.close()
}
