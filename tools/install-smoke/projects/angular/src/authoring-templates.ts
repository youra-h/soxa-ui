/** Compile the published templates with their public surfaces and imports. */

import { NgTemplateOutlet } from '@angular/common'
import { Component } from '@angular/core'
import type {
	IAlert,
	IDateInput,
	IDatePicker,
	IFileUpload,
	INumberInput,
	IPagination,
	ISlider,
	IStepper,
	IStepperItem,
	TTree,
} from '@soxa-ui/core'
import {
	AttributesDirective,
	RoleIconDirective,
	SlotDirective,
	TButtonComponent,
	TCalendarComponent,
	TDateInputComponent,
	TFrameComponent,
	TIconComponent,
	TInputComponent,
	TPopoverComponent,
	TStepperItemComponent,
	TextPipe,
} from '@soxa-ui/angular'
import {
	FieldTextDirective,
	TAlertSurface,
	TDateInputSurface,
	TDatePickerSurface,
	TFileUploadSurface,
	TNumberInputSurface,
	TPaginationSurface,
	TSliderSurface,
	TStepperItemSurface,
	TStepperSurface,
	TTreeSurface,
	alertTemplate,
	dateInputTemplate,
	datePickerRootSpec,
	datePickerTemplate,
	fileUploadTemplate,
	numberInputTemplate,
	paginationTemplate,
	paginationTemplateImports,
	provideElevator,
	setupAlert,
	setupDateInput,
	setupDatePicker,
	setupFileUpload,
	setupNumberInput,
	setupPagination,
	setupSlider,
	sliderTemplate,
	setupStepper,
	setupStepperItem,
	setupTree,
	stepperItemTemplate,
	stepperTemplate,
	treeTemplate,
	treeTemplateImports,
} from '@soxa-ui/angular/authoring'

@Component({
	selector: '[authored-alert]',
	imports: [
		NgTemplateOutlet,
		AttributesDirective,
		RoleIconDirective,
		TButtonComponent,
		TIconComponent,
	],
	template: alertTemplate,
})
export class AuthoredAlert extends TAlertSurface<IAlert> {
	constructor() {
		super(setupAlert, { strategy: 'host' })
	}
}

@Component({
	selector: '[authored-date-input]',
	imports: [
		NgTemplateOutlet,
		AttributesDirective,
		RoleIconDirective,
		TButtonComponent,
		TIconComponent,
	],
	providers: [provideElevator()],
	template: dateInputTemplate,
})
export class AuthoredDateInput extends TDateInputSurface<IDateInput> {
	constructor() {
		super(setupDateInput, { strategy: 'host', id: 'id' })
	}
}

@Component({
	selector: '[authored-date-picker]',
	imports: [
		NgTemplateOutlet,
		AttributesDirective,
		RoleIconDirective,
		SlotDirective,
		TButtonComponent,
		TCalendarComponent,
		TDateInputComponent,
		TFrameComponent,
		TIconComponent,
	],
	providers: [provideElevator()],
	template: datePickerTemplate,
})
export class AuthoredDatePicker extends TDatePickerSurface<IDatePicker> {
	constructor() {
		super(setupDatePicker, datePickerRootSpec)
	}
}

@Component({
	selector: '[authored-file-upload]',
	imports: [NgTemplateOutlet, RoleIconDirective, TButtonComponent, TIconComponent],
	template: fileUploadTemplate,
})
export class AuthoredFileUpload extends TFileUploadSurface<IFileUpload> {
	constructor() {
		super(setupFileUpload, { strategy: 'host' })
	}
}

@Component({
	selector: '[authored-number-input]',
	imports: [
		NgTemplateOutlet,
		AttributesDirective,
		FieldTextDirective,
		RoleIconDirective,
		TextPipe,
		TButtonComponent,
		TIconComponent,
	],
	providers: [provideElevator()],
	template: numberInputTemplate,
})
export class AuthoredNumberInput extends TNumberInputSurface<INumberInput> {
	constructor() {
		super(setupNumberInput, {
			strategy: 'host',
			sets: ['attrs', 'dataset'],
			control: true,
		})
	}
}

@Component({
	selector: '[authored-pagination]',
	imports: [
		NgTemplateOutlet,
		AttributesDirective,
		RoleIconDirective,
		SlotDirective,
		TButtonComponent,
		TIconComponent,
		TInputComponent,
		TPopoverComponent,
		...paginationTemplateImports,
	],
	providers: [provideElevator()],
	template: paginationTemplate,
})
export class AuthoredPagination extends TPaginationSurface<IPagination> {
	constructor() {
		super((ctrl, inputs) => setupPagination(ctrl, inputs, this.engine), { strategy: 'host' })
	}
}

@Component({
	selector: '[authored-stepper]',
	imports: [NgTemplateOutlet, TStepperItemComponent],
	providers: [provideElevator()],
	template: stepperTemplate,
})
export class AuthoredStepper extends TStepperSurface<IStepper> {
	constructor() {
		super((ctrl, inputs) => setupStepper(ctrl, inputs, this.engine), { strategy: 'host' })
	}
}

@Component({
	selector: '[authored-stepper-item]',
	imports: [NgTemplateOutlet, AttributesDirective, RoleIconDirective, TIconComponent],
	template: stepperItemTemplate,
})
export class AuthoredStepperItem extends TStepperItemSurface<IStepperItem> {
	constructor() {
		super(setupStepperItem, { strategy: 'host', sets: ['dataset'], control: true })
	}
}

@Component({
	selector: '[authored-tree]',
	imports: [NgTemplateOutlet, ...treeTemplateImports],
	providers: [provideElevator()],
	template: treeTemplate,
})
export class AuthoredTree extends TTreeSurface<TTree> {
	constructor() {
		super((ctrl, props) => setupTree(ctrl, props, this.engine), {
			strategy: 'host',
			sets: ['attrs', 'aria', 'dataset'],
		})
	}
}

/** Existing authoring imports must still compile when no interval is declared. */
@Component({
	selector: 'app-authored-slider',
	imports: [NgTemplateOutlet, AttributesDirective, FieldTextDirective, TextPipe],
	providers: [provideElevator()],
	template: sliderTemplate,
})
export class AuthoredSlider extends TSliderSurface<ISlider> {
	constructor() {
		super(setupSlider, { strategy: 'host', aria: 'rootAria' })
	}
}
