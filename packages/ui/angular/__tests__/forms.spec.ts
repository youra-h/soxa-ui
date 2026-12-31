import { describe, it, expect, vi } from 'vitest'
import { ChangeDetectionStrategy, Component, signal, ɵgetDirectiveDef } from '@angular/core'
import { TestBed } from '@angular/core/testing'
import { By } from '@angular/platform-browser'
import {
	FormsModule,
	ReactiveFormsModule,
	FormControl,
	FormGroup,
	NgForm,
	NgModel,
} from '@angular/forms'
import * as core from '@soxa-ui/core'
import * as angular from '@soxa-ui/angular'
import { exportedDeclarations } from './declarations'
import {
	isFormInitializing,
	ValueAccessorDirective,
} from '../src/adapter/runtime/value-accessor.directive'
import type { TOutputOf } from '../src/adapter/runtime/useAdapter'
import { TTextareaSurface } from '../src/generated/textarea.metadata'
import { setupTextarea } from '../src/components/textarea/setup.component'

function blurControl(root: HTMLElement): void {
	const target = root.querySelector('input, textarea, [role=listbox]') ?? root
	target.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
}

const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
class ReactiveHost {
	readonly control = new FormControl<unknown>(null)
}
class ModelHost {
	readonly value = signal<unknown>(null)
}

@Component({
	selector: 'probe-input-reactive',
	imports: [ReactiveFormsModule, angular.TInputComponent],
	template: '<div so-input [ctrl]="ctrl" [formControl]="control"></div>',
})
class InputReactive extends ReactiveHost {
	readonly ctrl = new core.TInput()
}

@Component({
	selector: 'probe-input-model',
	imports: [FormsModule, angular.TInputComponent],
	template: '<div so-input [ctrl]="ctrl" [(ngModel)]="value"></div>',
})
class InputModel extends ModelHost {
	readonly ctrl = new core.TInput()
}

@Component({
	selector: 'probe-textarea-reactive',
	imports: [ReactiveFormsModule, angular.TTextareaComponent],
	template: '<div so-textarea [ctrl]="ctrl" [formControl]="control"></div>',
})
class TextareaReactive extends ReactiveHost {
	readonly ctrl = new core.TTextarea()
}

@Component({
	selector: 'probe-textarea-model',
	imports: [FormsModule, angular.TTextareaComponent],
	template: '<div so-textarea [ctrl]="ctrl" [(ngModel)]="value"></div>',
})
class TextareaModel extends ModelHost {
	readonly ctrl = new core.TTextarea()
}

@Component({
	selector: 'probe-number-input-reactive',
	imports: [ReactiveFormsModule, angular.TNumberInputComponent],
	template: '<div so-number-input [ctrl]="ctrl" [formControl]="control"></div>',
})
class NumberInputReactive extends ReactiveHost {
	readonly ctrl = new core.TNumberInput()
}

@Component({
	selector: 'probe-number-input-model',
	imports: [FormsModule, angular.TNumberInputComponent],
	template: '<div so-number-input [ctrl]="ctrl" [(ngModel)]="value"></div>',
})
class NumberInputModel extends ModelHost {
	readonly ctrl = new core.TNumberInput()
}

@Component({
	selector: 'probe-check-box-reactive',
	imports: [ReactiveFormsModule, angular.TCheckBoxComponent],
	template: '<div so-check-box [ctrl]="ctrl" [formControl]="control"></div>',
})
class CheckBoxReactive extends ReactiveHost {
	readonly ctrl = new core.TCheckBox()
}

@Component({
	selector: 'probe-check-box-model',
	imports: [FormsModule, angular.TCheckBoxComponent],
	template: '<div so-check-box [ctrl]="ctrl" [(ngModel)]="value"></div>',
})
class CheckBoxModel extends ModelHost {
	readonly ctrl = new core.TCheckBox()
}

@Component({
	selector: 'probe-switch-reactive',
	imports: [ReactiveFormsModule, angular.TSwitchComponent],
	template: '<div so-switch [ctrl]="ctrl" [formControl]="control"></div>',
})
class SwitchReactive extends ReactiveHost {
	readonly ctrl = new core.TSwitch()
}

@Component({
	selector: 'probe-switch-model',
	imports: [FormsModule, angular.TSwitchComponent],
	template: '<div so-switch [ctrl]="ctrl" [(ngModel)]="value"></div>',
})
class SwitchModel extends ModelHost {
	readonly ctrl = new core.TSwitch()
}

@Component({
	selector: 'probe-slider-reactive',
	imports: [ReactiveFormsModule, angular.TSliderComponent],
	template: '<div so-slider [ctrl]="ctrl" [formControl]="control"></div>',
})
class SliderReactive extends ReactiveHost {
	readonly ctrl = new core.TSlider()
}

@Component({
	selector: 'probe-slider-model',
	imports: [FormsModule, angular.TSliderComponent],
	template: '<div so-slider [ctrl]="ctrl" [(ngModel)]="value"></div>',
})
class SliderModel extends ModelHost {
	readonly ctrl = new core.TSlider()
}

@Component({
	selector: 'probe-rating-reactive',
	imports: [ReactiveFormsModule, angular.TRatingComponent],
	template: '<div so-rating [ctrl]="ctrl" [formControl]="control"></div>',
})
class RatingReactive extends ReactiveHost {
	readonly ctrl = new core.TRating()
}

@Component({
	selector: 'probe-rating-model',
	imports: [FormsModule, angular.TRatingComponent],
	template: '<div so-rating [ctrl]="ctrl" [(ngModel)]="value"></div>',
})
class RatingModel extends ModelHost {
	readonly ctrl = new core.TRating()
}

@Component({
	selector: 'probe-radio-group-reactive',
	imports: [ReactiveFormsModule, angular.TRadioGroupComponent],
	template: '<div so-radio-group [ctrl]="ctrl" [formControl]="control" [items]="items"></div>',
})
class RadioGroupReactive extends ReactiveHost {
	readonly ctrl = new core.TRadioGroup()
	readonly items = [
		{ value: 'a', text: 'A' },
		{ value: 'b', text: 'B' },
	]
}

@Component({
	selector: 'probe-radio-group-model',
	imports: [FormsModule, angular.TRadioGroupComponent],
	template: '<div so-radio-group [ctrl]="ctrl" [(ngModel)]="value" [items]="items"></div>',
})
class RadioGroupModel extends ModelHost {
	readonly ctrl = new core.TRadioGroup()
	readonly items = [
		{ value: 'a', text: 'A' },
		{ value: 'b', text: 'B' },
	]
}

@Component({
	selector: 'probe-select-reactive',
	imports: [ReactiveFormsModule, angular.TSelectComponent],
	template: '<div so-select [ctrl]="ctrl" [formControl]="control" [items]="items"></div>',
})
class SelectReactive extends ReactiveHost {
	readonly ctrl = new core.TSelect()
	readonly items = [
		{ value: 'a', text: 'A' },
		{ value: 'b', text: 'B' },
	]
}

@Component({
	selector: 'probe-select-model',
	imports: [FormsModule, angular.TSelectComponent],
	template: '<div so-select [ctrl]="ctrl" [(ngModel)]="value" [items]="items"></div>',
})
class SelectModel extends ModelHost {
	readonly ctrl = new core.TSelect()
	readonly items = [
		{ value: 'a', text: 'A' },
		{ value: 'b', text: 'B' },
	]
}

@Component({
	selector: 'probe-list-box-reactive',
	imports: [ReactiveFormsModule, angular.TListBoxComponent],
	template: '<div so-list-box [ctrl]="ctrl" [formControl]="control" [items]="items"></div>',
})
class ListBoxReactive extends ReactiveHost {
	readonly ctrl = new core.TListBox()
	readonly items = [
		{ value: 'a', text: 'A' },
		{ value: 'b', text: 'B' },
	]
}

@Component({
	selector: 'probe-list-box-model',
	imports: [FormsModule, angular.TListBoxComponent],
	template: '<div so-list-box [ctrl]="ctrl" [(ngModel)]="value" [items]="items"></div>',
})
class ListBoxModel extends ModelHost {
	readonly ctrl = new core.TListBox()
	readonly items = [
		{ value: 'a', text: 'A' },
		{ value: 'b', text: 'B' },
	]
}

@Component({
	selector: 'probe-tags-reactive',
	imports: [ReactiveFormsModule, angular.TTagsComponent],
	template: '<div so-tags [ctrl]="ctrl" [formControl]="control" [items]="items"></div>',
})
class TagsReactive extends ReactiveHost {
	readonly ctrl = new core.TTags()
	readonly items = [
		{ value: 'a', text: 'A' },
		{ value: 'b', text: 'B' },
	]
}

@Component({
	selector: 'probe-tags-model',
	imports: [FormsModule, angular.TTagsComponent],
	template: '<div so-tags [ctrl]="ctrl" [(ngModel)]="value" [items]="items"></div>',
})
class TagsModel extends ModelHost {
	readonly ctrl = new core.TTags()
	readonly items = [
		{ value: 'a', text: 'A' },
		{ value: 'b', text: 'B' },
	]
}

@Component({
	selector: 'probe-calendar-reactive',
	imports: [ReactiveFormsModule, angular.TCalendarComponent],
	template: '<div so-calendar [ctrl]="ctrl" [formControl]="control"></div>',
})
class CalendarReactive extends ReactiveHost {
	readonly ctrl = new core.TCalendar()
}

@Component({
	selector: 'probe-calendar-model',
	imports: [FormsModule, angular.TCalendarComponent],
	template: '<div so-calendar [ctrl]="ctrl" [(ngModel)]="value"></div>',
})
class CalendarModel extends ModelHost {
	readonly ctrl = new core.TCalendar()
}

@Component({
	selector: 'probe-date-input-reactive',
	imports: [ReactiveFormsModule, angular.TDateInputComponent],
	template: '<div so-date-input [ctrl]="ctrl" [formControl]="control"></div>',
})
class DateInputReactive extends ReactiveHost {
	readonly ctrl = new core.TDateInput()
}

@Component({
	selector: 'probe-date-input-model',
	imports: [FormsModule, angular.TDateInputComponent],
	template: '<div so-date-input [ctrl]="ctrl" [(ngModel)]="value"></div>',
})
class DateInputModel extends ModelHost {
	readonly ctrl = new core.TDateInput()
}

@Component({
	selector: 'probe-date-picker-reactive',
	imports: [ReactiveFormsModule, angular.TDatePickerComponent],
	template: '<div so-date-picker [ctrl]="ctrl" [formControl]="control"></div>',
})
class DatePickerReactive extends ReactiveHost {
	readonly ctrl = new core.TDatePicker()
}

@Component({
	selector: 'probe-date-picker-model',
	imports: [FormsModule, angular.TDatePickerComponent],
	template: '<div so-date-picker [ctrl]="ctrl" [(ngModel)]="value"></div>',
})
class DatePickerModel extends ModelHost {
	readonly ctrl = new core.TDatePicker()
}

const cases = [
	{
		name: 'Input',
		reactive: InputReactive,
		model: InputModel,
		first: 'initial',
		next: 'changed',
		reset: undefined,
	},
	{
		name: 'Textarea',
		reactive: TextareaReactive,
		model: TextareaModel,
		first: 'initial',
		next: 'changed',
		reset: '',
	},
	{
		name: 'NumberInput',
		reactive: NumberInputReactive,
		model: NumberInputModel,
		first: 2,
		next: 3,
		reset: undefined,
	},
	{
		name: 'CheckBox',
		reactive: CheckBoxReactive,
		model: CheckBoxModel,
		first: false,
		next: true,
		reset: false,
	},
	{
		name: 'Switch',
		reactive: SwitchReactive,
		model: SwitchModel,
		first: false,
		next: true,
		reset: false,
	},
	{ name: 'Slider', reactive: SliderReactive, model: SliderModel, first: 2, next: 3, reset: 0 },
	{ name: 'Rating', reactive: RatingReactive, model: RatingModel, first: 2, next: 3, reset: 0 },
	{
		name: 'RadioGroup',
		reactive: RadioGroupReactive,
		model: RadioGroupModel,
		first: 'a',
		next: 'b',
		reset: undefined,
	},
	{
		name: 'Select',
		reactive: SelectReactive,
		model: SelectModel,
		first: 'a',
		next: 'b',
		reset: undefined,
	},
	{
		name: 'ListBox',
		reactive: ListBoxReactive,
		model: ListBoxModel,
		first: 'a',
		next: 'b',
		reset: undefined,
	},
	{
		name: 'Tags',
		reactive: TagsReactive,
		model: TagsModel,
		first: 'a',
		next: 'b',
		reset: undefined,
	},
	{
		name: 'Calendar',
		reactive: CalendarReactive,
		model: CalendarModel,
		first: '2026-11-07',
		next: '2026-11-08',
		reset: undefined,
	},
	{
		name: 'DateInput',
		reactive: DateInputReactive,
		model: DateInputModel,
		first: '2026-11-07',
		next: '2026-11-08',
		reset: undefined,
	},
	{
		name: 'DatePicker',
		reactive: DatePickerReactive,
		model: DatePickerModel,
		first: '2026-11-07',
		next: '2026-11-08',
		reset: undefined,
	},
] as const

describe('Angular Forms', () => {
	it.each(cases)(
		'$name: reactive write, change, disabled, touched and reset',
		async ({ reactive, first, next, reset }) => {
			const fixture = TestBed.createComponent<ReactiveHost & { ctrl: object }>(reactive)
			const host = fixture.componentInstance
			host.control.setValue(first)
			fixture.detectChanges()
			await frame()
			expect(Reflect.get(host.ctrl, 'value')).toEqual(first)
			const changes: unknown[] = []
			host.control.valueChanges.subscribe((value) => changes.push(value))
			host.control.setValue(next)
			expect(changes).toEqual([next])
			expect(Reflect.get(host.ctrl, 'value')).toEqual(next)
			host.control.setValue(first, { emitEvent: false })
			expect(changes).toEqual([next])
			Reflect.set(host.ctrl, 'value', next)
			expect(host.control.value).toEqual(next)
			expect(host.control.dirty).toBe(true)
			host.control.disable()
			expect(Reflect.get(host.ctrl, 'disabled')).toBe(true)
			host.control.enable()
			expect(Reflect.get(host.ctrl, 'disabled')).toBe(false)
			expect(host.control.touched).toBe(false)
			blurControl(
				fixture.debugElement.query(By.directive(ValueAccessorDirective)).nativeElement,
			)
			expect(host.control.touched).toBe(true)
			host.control.reset()
			expect(host.control.value).toBeNull()
			expect(Reflect.get(host.ctrl, 'value')).toEqual(reset)
			expect(host.control.pristine).toBe(true)
			expect(host.control.untouched).toBe(true)
		},
	)

	it.each(cases)(
		'$name: ngModel writes, receives changes and resets',
		async ({ model, first, next, reset }) => {
			const fixture = TestBed.createComponent<ModelHost & { ctrl: object }>(model)
			const host = fixture.componentInstance
			host.value.set(first)
			fixture.detectChanges()
			await fixture.whenStable()
			await frame()
			expect(Reflect.get(host.ctrl, 'value')).toEqual(first)
			host.value.set(next)
			fixture.detectChanges()
			await fixture.whenStable()
			expect(Reflect.get(host.ctrl, 'value')).toEqual(next)
			Reflect.set(host.ctrl, 'value', first)
			expect(host.value()).toEqual(first)
			const form = fixture.debugElement
				.query(By.directive(NgModel))
				.injector.get(NgModel).control
			form.disable()
			expect(Reflect.get(host.ctrl, 'disabled')).toBe(true)
			form.enable()
			expect(Reflect.get(host.ctrl, 'disabled')).toBe(false)
			blurControl(
				fixture.debugElement.query(By.directive(ValueAccessorDirective)).nativeElement,
			)
			expect(form.touched).toBe(true)
			form.reset()
			expect(host.value()).toBeNull()
			expect(Reflect.get(host.ctrl, 'value')).toEqual(reset)
		},
	)

	it('provides an accessor on every exported component with a writable value model', () => {
		const declarations = exportedDeclarations().filter((d) => d.soxa)
		expect(declarations.length).toBeGreaterThan(50)
		for (const declaration of declarations) {
			const definition = ɵgetDirectiveDef(declaration.type)
			const forms =
				definition?.hostDirectives?.some(
					(entry) =>
						typeof entry !== 'function' && entry.directive === ValueAccessorDirective,
				) ?? false
			expect(forms, declaration.name).toBe(declaration.outputs.includes('valueChange'))
		}
	})
})

@Component({
	selector: 'probe-form-group',
	imports: [ReactiveFormsModule, angular.TInputComponent],
	template: '<form [formGroup]="form"><div so-input formControlName="name"></div></form>',
})
class GroupHost {
	readonly form = new FormGroup({
		name: new FormControl('initial', { nonNullable: true, updateOn: 'blur' }),
	})
}

describe('form lifecycle', () => {
	it.each(['before', 'after'])(
		'reports touched when registered %s connect without onChange',
		(order) => {
			const fixture = TestBed.createDirective(ValueAccessorDirective, { tagName: 'div' })
			const accessor = fixture.directiveInstance
			const inside = fixture.nativeElement.appendChild(document.createElement('input'))
			const outside = document.createElement('button')
			const onTouched = vi.fn()
			const stop = vi.fn()

			let outputOf: TOutputOf = () => undefined
			const syncEvents = vi.fn((resolve: TOutputOf) => {
				outputOf = resolve
				return stop
			})
			const blur = (relatedTarget: Element) => {
				outputOf('soActionBlur')?.emit(new FocusEvent('focusout', { relatedTarget }))
			}

			if (order === 'before') accessor.registerOnTouched(onTouched)

			accessor.connect({
				syncEvents,
				syncInputs(inputs) {
					if ('value' in inputs) outputOf('valueChange')?.emit(inputs.value)
				},
				resetInputs: vi.fn(),
			})

			if (order === 'after') {
				expect(syncEvents).not.toHaveBeenCalled()
				accessor.registerOnTouched(onTouched)
			}

			outputOf('valueChange')?.emit('before change')
			blur(inside)
			expect(onTouched).not.toHaveBeenCalled()

			blur(outside)
			expect(onTouched).toHaveBeenCalledTimes(1)

			const onChange = vi.fn()
			accessor.registerOnChange(onChange)
			outputOf('valueChange')?.emit('first')
			expect(onChange).toHaveBeenCalledExactlyOnceWith('first')

			const latestTouched = vi.fn()
			const latestChange = vi.fn()
			accessor.registerOnTouched(latestTouched)
			accessor.registerOnChange(latestChange)
			accessor.writeValue('from form')

			blur(outside)
			outputOf('valueChange')?.emit('typed')

			expect(syncEvents).toHaveBeenCalledTimes(1)
			expect(onTouched).toHaveBeenCalledTimes(1)
			expect(latestTouched).toHaveBeenCalledTimes(1)
			expect(onChange).toHaveBeenCalledTimes(1)
			expect(latestChange).toHaveBeenCalledExactlyOnceWith('typed')

			fixture.destroy()
			blur(outside)
			outputOf('valueChange')?.emit('removed')

			expect(stop).toHaveBeenCalledTimes(1)
			expect(latestTouched).toHaveBeenCalledTimes(1)
			expect(onChange).toHaveBeenCalledTimes(1)
			expect(latestChange).toHaveBeenCalledTimes(1)
		},
	)

	it('supports formControlName, updateOn blur, internal focus moves and non-nullable reset', async () => {
		const fixture = TestBed.createComponent(GroupHost)
		fixture.detectChanges()
		await frame()
		const host = fixture.componentInstance
		const root: HTMLElement = fixture.nativeElement
		const field = root.querySelector('input')
		if (!field) throw new Error('Missing input')
		expect(field.value).toBe('initial')
		field.value = 'typed'
		field.dispatchEvent(new Event('input', { bubbles: true }))
		expect(host.form.controls.name.value).toBe('initial')
		field.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: field }))
		expect(host.form.controls.name.untouched).toBe(true)
		field.dispatchEvent(new FocusEvent('focusout', { bubbles: true }))
		expect(host.form.controls.name.value).toBe('typed')
		expect(host.form.controls.name.touched).toBe(true)
		fixture.detectChanges()
		host.form.reset()
		fixture.detectChanges()
		await fixture.whenStable()
		expect(field.value).toBe('initial')
		expect(host.form.controls.name.pristine).toBe(true)
	})
})

@Component({
	selector: '[probe-spy-textarea]',
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: '',
})
class SpyTextareaComponent extends TTextareaSurface<core.ITextarea> {
	readonly setupInputs: Record<string, unknown>[] = []
	readonly syncInputsCalls: object[] = []
	readonly resetInputsCalls: (readonly string[])[] = []

	constructor() {
		super(
			(ctrl, inputs) => {
				this.setupInputs.push({ ...inputs })

				const binding = setupTextarea(ctrl, inputs)
				const syncInputs = binding.syncInputs.bind(binding)
				const resetInputs = binding.resetInputs.bind(binding)

				binding.syncInputs = (next) => {
					this.syncInputsCalls.push({ ...next })
					syncInputs(next)
				}

				binding.resetInputs = (names) => {
					this.resetInputsCalls.push([...names])
					resetInputs(names)
				}

				return binding
			},
			{ strategy: 'host', sets: ['attrs', 'dataset'] },
		)
	}

	ctrlInstance(): core.ITextarea | undefined {
		return this.instance()
	}
}

@Component({
	selector: 'probe-early-writes-own',
	imports: [SpyTextareaComponent],
	template: '<div probe-spy-textarea (valueChange)="valueChanges.push($event)"></div>',
})
class EarlyWritesOwnHost {
	readonly valueChanges: unknown[] = []
}

@Component({
	selector: 'probe-early-writes-ctrl',
	imports: [SpyTextareaComponent],
	template:
		'<div probe-spy-textarea [ctrl]="ctrl" (valueChange)="valueChanges.push($event)"></div>',
})
class EarlyWritesCtrlHost {
	readonly ctrl = new core.TTextarea({ value: 'stale' })
	readonly valueChanges: unknown[] = []
}

@Component({
	selector: 'probe-initial-null-group',
	imports: [ReactiveFormsModule, angular.TTextareaComponent],
	template:
		'<form [formGroup]="form"><div so-textarea [ctrl]="ctrl" formControlName="note" (valueChange)="valueChanges.push($event)"></div></form>',
})
class InitialNullGroupHost {
	readonly ctrl = new core.TTextarea({ value: 'stale' })
	readonly form = new FormGroup({
		note: new FormControl<string | null>(null),
	})
	readonly valueChanges: unknown[] = []
}

@Component({
	selector: 'probe-initial-model-output',
	imports: [FormsModule, angular.TTextareaComponent],
	template:
		'<div so-textarea [ctrl]="ctrl" [(ngModel)]="value" (valueChange)="valueChanges.push($event)"></div>',
})
class InitialModelOutputHost {
	readonly ctrl = new core.TTextarea({ value: 'stale' })
	readonly value = signal<string | null>('initial')
	readonly valueChanges: unknown[] = []
}

@Component({
	selector: 'probe-named-model-output',
	imports: [FormsModule, angular.TTextareaComponent],
	template: `
		<form>
			<div
				so-textarea
				name="note"
				[ctrl]="ctrl"
				[(ngModel)]="value"
				(valueChange)="changes.push($event)"
			></div>
		</form>
	`,
})
class NamedModelHost {
	ctrl?: core.TTextarea
	readonly value = signal('initial')
	readonly changes: unknown[] = []
}

describe('initial form writes', () => {
	it('clears an existing ctrl value when the initial form value is null', () => {
		const fixture = TestBed.createComponent(InputReactive)
		fixture.componentInstance.ctrl.value = 'stale'
		fixture.detectChanges()
		expect(fixture.componentInstance.ctrl.value).toBeUndefined()
		expect(fixture.componentInstance.control.value).toBeNull()
	})

	it('skips connect writes when no early form values were queued', () => {
		const fixture = TestBed.createComponent(EarlyWritesOwnHost)
		const probeEl = fixture.debugElement.query(By.directive(SpyTextareaComponent))
		const probe = probeEl.injector.get(SpyTextareaComponent)

		fixture.detectChanges()

		expect(probe.setupInputs).toEqual([{ tag: 'div' }])
		expect(probe.syncInputsCalls).toEqual([])
		expect(probe.resetInputsCalls).toEqual([])
	})

	it('applies early value and disabled once on connect without seeding setup twice', () => {
		const fixture = TestBed.createComponent(EarlyWritesOwnHost)
		const host = fixture.componentInstance
		const probeEl = fixture.debugElement.query(By.directive(SpyTextareaComponent))
		const probe = probeEl.injector.get(SpyTextareaComponent)
		const accessor = probeEl.injector.get(ValueAccessorDirective)
		const onChange = vi.fn()

		accessor.registerOnChange(onChange)
		accessor.writeValue('initial')
		accessor.setDisabledState(true)

		fixture.detectChanges()

		const ctrl = probe.ctrlInstance()
		if (!ctrl) throw new Error('Missing assembled textarea instance')

		expect(probe.setupInputs).toEqual([{ tag: 'div' }])
		expect(probe.syncInputsCalls).toEqual([{ value: 'initial', disabled: true }])
		expect(probe.resetInputsCalls).toEqual([])
		expect(host.valueChanges).toEqual([])
		expect(onChange).toHaveBeenCalledTimes(0)
		expect(ctrl.value).toBe('initial')
		expect(ctrl.disabled).toBe(true)

		accessor.setDisabledState(false)
		expect(ctrl.disabled).toBe(false)
		expect(onChange).toHaveBeenCalledTimes(0)

		accessor.writeValue('updated')
		expect(ctrl.value).toBe('updated')
		expect(onChange).toHaveBeenCalledTimes(0)

		ctrl.value = 'typed'
		expect(onChange).toHaveBeenCalledTimes(1)
		expect(onChange).toHaveBeenLastCalledWith('typed')
		expect(host.valueChanges).toEqual(['updated', 'typed'])

		accessor.writeValue(null)
		expect(ctrl.value).toBe('')
		expect(onChange).toHaveBeenCalledTimes(1)
	})

	it('applies only the latest early non-default writes once onto external ctrl', () => {
		const fixture = TestBed.createComponent(EarlyWritesCtrlHost)
		const host = fixture.componentInstance
		const probeEl = fixture.debugElement.query(By.directive(SpyTextareaComponent))
		const probe = probeEl.injector.get(SpyTextareaComponent)
		const accessor = probeEl.injector.get(ValueAccessorDirective)
		const onChange = vi.fn()

		accessor.registerOnChange(onChange)
		accessor.writeValue('first')
		accessor.setDisabledState(false)
		accessor.writeValue('final')
		accessor.setDisabledState(true)

		fixture.detectChanges()

		expect(probe.setupInputs).toEqual([{ tag: 'div' }])
		expect(probe.syncInputsCalls).toEqual([{ value: 'final', disabled: true }])
		expect(probe.resetInputsCalls).toEqual([])
		expect(host.valueChanges).toEqual([])
		expect(onChange).toHaveBeenCalledTimes(0)
		expect(host.ctrl.value).toBe('final')
		expect(host.ctrl.disabled).toBe(true)
	})

	it('applies early writes ending with null once without external ctrl', () => {
		const fixture = TestBed.createComponent(EarlyWritesOwnHost)
		const host = fixture.componentInstance
		const probeEl = fixture.debugElement.query(By.directive(SpyTextareaComponent))
		const probe = probeEl.injector.get(SpyTextareaComponent)
		const accessor = probeEl.injector.get(ValueAccessorDirective)
		const onChange = vi.fn()

		accessor.registerOnChange(onChange)
		accessor.writeValue('first')
		accessor.setDisabledState(true)
		accessor.writeValue('second')
		accessor.writeValue(null)

		fixture.detectChanges()

		const ctrl = probe.ctrlInstance()
		if (!ctrl) throw new Error('Missing assembled textarea instance')

		expect(probe.setupInputs).toEqual([{ tag: 'div' }])
		expect(probe.resetInputsCalls).toEqual([['value']])
		expect(probe.syncInputsCalls).toEqual([{ disabled: true }])
		expect(host.valueChanges).toEqual([])
		expect(onChange).toHaveBeenCalledTimes(0)
		expect(ctrl.value).toBe('')
		expect(ctrl.disabled).toBe(true)
	})

	it('resets a non-default external ctrl on early null once without spurious valueChange', () => {
		const fixture = TestBed.createComponent(EarlyWritesCtrlHost)
		const host = fixture.componentInstance
		const probeEl = fixture.debugElement.query(By.directive(SpyTextareaComponent))
		const probe = probeEl.injector.get(SpyTextareaComponent)
		const accessor = probeEl.injector.get(ValueAccessorDirective)
		const onChange = vi.fn()

		accessor.registerOnChange(onChange)
		accessor.writeValue('first')
		accessor.setDisabledState(true)
		accessor.writeValue(null)

		fixture.detectChanges()

		expect(probe.setupInputs).toEqual([{ tag: 'div' }])
		expect(probe.resetInputsCalls).toEqual([['value']])
		expect(probe.syncInputsCalls).toEqual([{ disabled: true }])
		expect(host.valueChanges).toEqual([])
		expect(onChange).toHaveBeenCalledTimes(0)
		expect(host.ctrl.value).toBe('')
		expect(host.ctrl.disabled).toBe(true)
	})

	it('applies early default-valued writes onto a dirty external ctrl without spurious events', () => {
		const fixture = TestBed.createComponent(EarlyWritesCtrlHost)
		const host = fixture.componentInstance
		host.ctrl.disabled = true
		const probeEl = fixture.debugElement.query(By.directive(SpyTextareaComponent))
		const probe = probeEl.injector.get(SpyTextareaComponent)
		const accessor = probeEl.injector.get(ValueAccessorDirective)
		const onChange = vi.fn()

		accessor.registerOnChange(onChange)
		accessor.writeValue('')
		accessor.setDisabledState(false)

		fixture.detectChanges()

		expect(probe.setupInputs).toEqual([{ tag: 'div' }])
		expect(probe.syncInputsCalls).toEqual([{ value: '', disabled: false }])
		expect(probe.resetInputsCalls).toEqual([])
		expect(host.valueChanges).toEqual([])
		expect(onChange).toHaveBeenCalledTimes(0)
		expect(host.ctrl.value).toBe('')
		expect(host.ctrl.disabled).toBe(false)
	})

	it('keeps Reactive Forms init silent on external ctrl null reset and delivers first user change once', async () => {
		const fixture = TestBed.createComponent(InitialNullGroupHost)
		const host = fixture.componentInstance
		const controlChanges: unknown[] = []
		host.form.controls.note.valueChanges.subscribe((value) => controlChanges.push(value))

		fixture.detectChanges()
		await frame()

		expect(host.ctrl.value).toBe('')
		expect(host.form.controls.note.value).toBeNull()
		expect(host.valueChanges).toEqual([])
		expect(controlChanges).toEqual([])

		const root: HTMLElement = fixture.nativeElement
		const field = root.querySelector<HTMLTextAreaElement>('textarea')
		if (!field) throw new Error('Missing textarea')

		field.value = 'typed'
		field.dispatchEvent(new Event('input', { bubbles: true }))

		expect(host.form.controls.note.value).toBe('typed')
		expect(controlChanges).toEqual(['typed'])
		expect(host.valueChanges).toEqual(['typed'])

		host.form.controls.note.disable()
		expect(host.ctrl.disabled).toBe(true)
		host.form.controls.note.enable()
		expect(host.ctrl.disabled).toBe(false)

		controlChanges.length = 0
		host.form.reset()

		expect(host.ctrl.value).toBe('')
		expect(host.form.controls.note.value).toBeNull()
		expect(host.form.controls.note.pristine).toBe(true)
		expect(controlChanges).toEqual([null])
	})

	it('resets the value once per form command, including after a user edit', () => {
		const fixture = TestBed.createComponent(InitialNullGroupHost)
		const host = fixture.componentInstance
		const write = vi.spyOn(host.ctrl, 'value', 'set')

		fixture.detectChanges()

		expect(write.mock.calls).toEqual([['']])

		host.form.controls.note.setValue('saved')
		write.mockClear()
		host.form.reset()

		expect(write.mock.calls).toEqual([['']])

		host.ctrl.value = 'edited'
		write.mockClear()
		host.form.reset()

		expect(write.mock.calls).toEqual([['']])
	})

	it('delivers a reset and the following write from the same output handler in order', () => {
		const fixture = TestBed.createComponent(InitialNullGroupHost)
		const host = fixture.componentInstance
		const control = host.form.controls.note
		const write = vi.spyOn(host.ctrl, 'value', 'set')

		fixture.detectChanges()
		write.mockClear()

		const textarea = fixture.debugElement.query(By.directive(angular.TTextareaComponent))
		const component = textarea.injector.get(angular.TTextareaComponent)
		component.valueChange.subscribe((value) => {
			if (value !== 'outer') return

			control.reset()
			control.setValue('last')
		})

		control.setValue('outer')

		expect(write.mock.calls).toEqual([['outer'], [''], ['last']])
		expect(host.valueChanges).toEqual(['outer', '', 'last'])
		expect(host.ctrl.value).toBe('last')
	})

	it('applies a nested post-registration write after an initial flush finishes', () => {
		const fixture = TestBed.createComponent(EarlyWritesOwnHost)
		const host = fixture.componentInstance
		const probeEl = fixture.debugElement.query(By.directive(SpyTextareaComponent))
		const probe = probeEl.injector.get(SpyTextareaComponent)
		const accessor = probeEl.injector.get(ValueAccessorDirective)
		const onChange = vi.fn()

		fixture.detectChanges()

		const ctrl = probe.ctrlInstance()
		if (!ctrl) throw new Error('Missing assembled textarea instance')

		let triggered = false
		const onValue = () => {
			if (triggered) return

			triggered = true
			expect(isFormInitializing(accessor)).toBe(true)
			accessor.registerOnChange(onChange)
			accessor.writeValue('nested')
		}

		ctrl.events.on('change:value', onValue)

		// Runs before registerOnChange (silent), while the listener registers and queues a write.
		accessor.writeValue('outer')
		ctrl.events.off('change:value', onValue)

		expect(isFormInitializing(accessor)).toBe(false)

		ctrl.value = 'after'

		expect(host.valueChanges).toEqual(['nested', 'after'])
		expect(onChange).toHaveBeenCalledExactlyOnceWith('after')
	})

	it('keeps a nested setDisabledState triggered during a pending null reset', () => {
		const fixture = TestBed.createComponent(EarlyWritesCtrlHost)
		const host = fixture.componentInstance
		const probeEl = fixture.debugElement.query(By.directive(SpyTextareaComponent))
		const accessor = probeEl.injector.get(ValueAccessorDirective)
		const onValue = () => {
			accessor.setDisabledState(false)
		}

		host.ctrl.events.on('change:value', onValue)
		accessor.writeValue(null)
		accessor.setDisabledState(true)

		fixture.detectChanges()
		host.ctrl.events.off('change:value', onValue)

		expect(host.ctrl.value).toBe('')
		expect(host.ctrl.disabled).toBe(false)
	})

	it('keeps a nested writeValue triggered during a pending disabled update', () => {
		const fixture = TestBed.createComponent(EarlyWritesCtrlHost)
		const host = fixture.componentInstance
		const probeEl = fixture.debugElement.query(By.directive(SpyTextareaComponent))
		const accessor = probeEl.injector.get(ValueAccessorDirective)
		const write = vi.spyOn(host.ctrl, 'value', 'set')
		const onDisabled = () => {
			accessor.writeValue('new')
		}

		host.ctrl.events.on('change:disabled', onDisabled)
		accessor.writeValue('old')
		accessor.setDisabledState(true)

		fixture.detectChanges()
		host.ctrl.events.off('change:disabled', onDisabled)

		expect(host.ctrl.disabled).toBe(true)
		expect(host.ctrl.value).toBe('new')
		expect(write.mock.calls).toEqual([['old'], ['new']])
	})

	it.each(['initial', 'stale', null])('applies ngModel %s once', async (value) => {
		const fixture = TestBed.createComponent(InitialModelOutputHost)
		const host = fixture.componentInstance
		const write = vi.spyOn(host.ctrl, 'value', 'set')
		host.value.set(value)

		fixture.detectChanges()
		await fixture.whenStable()

		expect(write.mock.calls).toEqual([[value ?? '']])
		expect(host.valueChanges).toEqual([])

		host.value.set('updated')
		fixture.detectChanges()
		await fixture.whenStable()

		expect(host.valueChanges).toEqual(['updated'])
	})

	it('silences only the first of two ngModel inputs before NgForm registration', async () => {
		const fixture = TestBed.createComponent(NamedModelHost)
		const host = fixture.componentInstance

		fixture.detectChanges()
		host.value.set('second')
		fixture.detectChanges()
		await fixture.whenStable()

		expect(host.changes).toEqual(['second'])
	})

	it('emits both updates when a programmatic write precedes the ngModel input', async () => {
		const fixture = TestBed.createComponent(InitialModelOutputHost)
		const host = fixture.componentInstance
		const model = fixture.debugElement.query(By.directive(NgModel)).injector.get(NgModel)

		fixture.detectChanges()
		model.control.setValue('intermediate', { emitViewToModelChange: false })

		expect(host.ctrl.value).toBe('intermediate')
		expect(host.valueChanges).toEqual(['intermediate'])

		await fixture.whenStable()

		expect(host.ctrl.value).toBe('initial')
		expect(host.valueChanges).toEqual(['intermediate', 'initial'])
	})

	it('preserves a non-null write queued before ngModel connects', async () => {
		const fixture = TestBed.createComponent(InitialModelOutputHost)
		const host = fixture.componentInstance
		const write = vi.spyOn(host.ctrl, 'value', 'set')
		const field = fixture.debugElement.query(By.directive(ValueAccessorDirective))

		field.injector.get(ValueAccessorDirective).writeValue('early')
		fixture.detectChanges()
		await fixture.whenStable()

		expect(write.mock.calls).toEqual([['early'], ['initial']])
		expect(host.valueChanges).toEqual([])
	})

	it('applies the existing NgForm control value before the bound input', async () => {
		const fixture = TestBed.createComponent(NamedModelHost)
		const host = fixture.componentInstance
		const form = fixture.debugElement.query(By.directive(NgForm)).injector.get(NgForm)
		host.ctrl = new core.TTextarea()
		const write = vi.spyOn(host.ctrl, 'value', 'set')
		form.form.registerControl('note', new FormControl('existing'))

		fixture.detectChanges()
		await fixture.whenStable()

		expect(write.mock.calls).toEqual([['existing'], ['initial']])
		expect(host.changes).toEqual([])
	})

	it('handles delayed registration inside an NgForm and delivers user edits once', async () => {
		const fixture = TestBed.createComponent(NamedModelHost)
		const host = fixture.componentInstance
		const model = fixture.debugElement.query(By.directive(NgModel)).injector.get(NgModel)
		const onChange = vi.spyOn(model, 'viewToModelUpdate')

		fixture.detectChanges()
		await fixture.whenStable()
		await frame()
		fixture.detectChanges()

		const root: HTMLElement = fixture.nativeElement
		const field = root.querySelector('textarea')
		if (!field) throw new Error('Missing textarea')

		expect(field.value).toBe('initial')
		expect(onChange).not.toHaveBeenCalled()
		expect(host.changes).toEqual([])

		field.value = 'typed'
		field.dispatchEvent(new Event('input', { bubbles: true }))

		expect(host.value()).toBe('typed')
		expect(onChange).toHaveBeenCalledExactlyOnceWith('typed')
		expect(host.changes).toEqual(['typed'])
	})

	it('handles post-connect writes, disabled toggle, first user change and reset with ngModel', async () => {
		const fixture = TestBed.createComponent(InitialModelOutputHost)
		const host = fixture.componentInstance
		const model = fixture.debugElement.query(By.directive(NgModel)).injector.get(NgModel)
		const onChange = vi.spyOn(model, 'viewToModelUpdate')

		fixture.detectChanges()
		await fixture.whenStable()
		await frame()

		expect(onChange).not.toHaveBeenCalled()
		expect(host.ctrl.value).toBe('initial')
		expect(host.value()).toBe('initial')
		expect(host.valueChanges).toEqual([])

		const control = model.control
		const controlChanges: unknown[] = []
		control.valueChanges.subscribe((value) => controlChanges.push(value))

		const root: HTMLElement = fixture.nativeElement
		const field = root.querySelector<HTMLTextAreaElement>('textarea')
		if (!field) throw new Error('Missing textarea')

		field.value = 'typed'
		field.dispatchEvent(new Event('input', { bubbles: true }))

		expect(host.value()).toBe('typed')
		expect(onChange).toHaveBeenCalledExactlyOnceWith('typed')
		expect(host.valueChanges).toEqual(['typed'])
		expect(controlChanges).toEqual(['typed'])

		control.disable()
		expect(host.ctrl.disabled).toBe(true)
		control.enable()
		expect(host.ctrl.disabled).toBe(false)

		controlChanges.length = 0
		control.reset()

		expect(host.ctrl.value).toBe('')
		expect(host.value()).toBeNull()
		expect(controlChanges).toEqual([null])
	})
})

@Component({
	selector: 'probe-submit-form',
	imports: [ReactiveFormsModule, angular.TInputComponent],
	template: '<form [formGroup]="form"><div so-input formControlName="name"></div></form>',
})
class SubmitHost {
	readonly form = new FormGroup({
		name: new FormControl('initial', { nonNullable: true, updateOn: 'submit' }),
	})
}

describe('forms lifecycle boundaries', () => {
	it('honors updateOn submit', async () => {
		const fixture = TestBed.createComponent(SubmitHost)
		fixture.detectChanges()
		await frame()
		const root: HTMLElement = fixture.nativeElement
		const field = root.querySelector('input')
		const form = root.querySelector('form')
		if (!field || !form) throw new Error('Missing form field')
		field.value = 'submitted'
		field.dispatchEvent(new Event('input', { bubbles: true }))
		expect(fixture.componentInstance.form.value.name).toBe('initial')
		form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
		expect(fixture.componentInstance.form.value.name).toBe('submitted')
	})

	it('applies initial disabled state and stops updates after removal', () => {
		const fixture = TestBed.createComponent(InputReactive)
		const host = fixture.componentInstance
		host.control.reset({ value: 'disabled', disabled: true })
		fixture.detectChanges()
		expect(host.ctrl.disabled).toBe(true)
		expect(host.ctrl.value).toBe('disabled')
		fixture.destroy()
		host.ctrl.value = 'removed'
		expect(host.control.value).toBe('disabled')
	})
})

function findOwnPanel(host: Element): HTMLElement {
	const panels = [...document.querySelectorAll<HTMLElement>('[data-owner]')]
	const match = panels.find(
		(panel) =>
			!host.contains(panel) &&
			(panel.classList.contains('so-select__panel') ||
				panel.classList.contains('so-date-picker__panel')),
	)

	if (!match) throw new Error('Missing teleported panel')

	return match
}

function panelFor(owner: Element, selector: string, index: number): HTMLElement {
	const panels = [...document.querySelectorAll<HTMLElement>(selector)]
	const panel = panels[index]

	if (!panel || owner.contains(panel)) {
		throw new Error(`Missing teleported panel ${selector}[${index}]`)
	}

	return panel
}

function trackFocusListeners(target: EventTarget): { active: () => number; restore: () => void } {
	const active = new Map<string, Set<EventListenerOrEventListenerObject>>()
	const origAdd = target.addEventListener.bind(target)
	const origRemove = target.removeEventListener.bind(target)
	const addSpy = vi.spyOn(target, 'addEventListener')
	const removeSpy = vi.spyOn(target, 'removeEventListener')

	addSpy.mockImplementation((type, listener, options) => {
		if ((type === 'focusin' || type === 'focusout') && listener) {
			let set = active.get(type)
			if (!set) {
				set = new Set()
				active.set(type, set)
			}
			set.add(listener)
		}

		origAdd(type, listener, options)
	})

	removeSpy.mockImplementation((type, listener, options) => {
		if ((type === 'focusin' || type === 'focusout') && listener) {
			active.get(type)?.delete(listener)
		}

		origRemove(type, listener, options)
	})

	return {
		active: () => [...active.values()].reduce((sum, set) => sum + set.size, 0),
		restore: () => {
			addSpy.mockRestore()
			removeSpy.mockRestore()
		},
	}
}

@Component({
	selector: 'probe-select-panel-blur',
	imports: [ReactiveFormsModule, angular.TSelectComponent],
	template: `
		<div
			so-select
			class="first-select"
			[ctrl]="firstCtrl"
			[formControl]="firstControl"
			[items]="items"
		></div>
		<div
			so-select
			class="second-select"
			[ctrl]="secondCtrl"
			[formControl]="secondControl"
			[items]="items"
		></div>
		<button type="button" class="outside">Outside</button>
	`,
})
class SelectPanelBlurHost {
	readonly firstCtrl = new core.TSelect()
	readonly secondCtrl = new core.TSelect()
	readonly firstControl = new FormControl<unknown>(null, { updateOn: 'blur' })
	readonly secondControl = new FormControl<unknown>(null)
	readonly items = [
		{ value: 'a', text: 'Alpha' },
		{ value: 'b', text: 'Beta' },
	]
}

@Component({
	selector: 'probe-date-picker-panel-blur',
	imports: [ReactiveFormsModule, angular.TDatePickerComponent],
	template: `
		<div
			so-date-picker
			class="first-picker"
			[ctrl]="firstCtrl"
			[formControl]="firstControl"
		></div>
		<div
			so-date-picker
			class="second-picker"
			[ctrl]="secondCtrl"
			[formControl]="secondControl"
		></div>
		<button type="button" class="outside">Outside</button>
	`,
})
class DatePickerPanelBlurHost {
	readonly firstCtrl = new core.TDatePicker()
	readonly secondCtrl = new core.TDatePicker()
	readonly firstControl = new FormControl<unknown>('2026-11-07', { updateOn: 'blur' })
	readonly secondControl = new FormControl<unknown>('2026-11-10')
}

describe('portal panel blur', () => {
	it('Select: keeps untouched across own panel focus moves and commits updateOn blur on exit', async () => {
		const fixture = TestBed.createComponent(SelectPanelBlurHost)
		const host = fixture.componentInstance
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()

		const root: HTMLElement = fixture.nativeElement
		const firstHost = root.querySelector<HTMLElement>('.first-select')
		const firstInput = firstHost?.querySelector<HTMLInputElement>('input')
		const outside = root.querySelector<HTMLButtonElement>('.outside')
		if (!firstHost || !firstInput || !outside) throw new Error('Missing Select host nodes')

		const touchedSpy = vi.spyOn(host.firstControl, 'markAsTouched')
		const values: unknown[] = []
		host.firstControl.valueChanges.subscribe((value) => values.push(value))

		firstInput.focus()
		host.firstCtrl.open = true
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()

		const firstPanel = panelFor(firstHost, '.so-select__panel', 0)
		const options = [...firstPanel.querySelectorAll<HTMLElement>('[role="option"]')]
		expect(options.length).toBe(2)
		expect(firstHost.contains(firstPanel)).toBe(false)

		// Move real focus from field into own panel and between options inside it.
		options[1].focus()
		expect(document.activeElement).toBe(options[1])
		expect(host.firstControl.untouched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(0)
		expect(values).toEqual([])

		options[0].focus()
		expect(document.activeElement).toBe(options[0])
		expect(host.firstControl.untouched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(0)

		// Return focus to the field and choose via keyboard before leaving outside.
		firstInput.focus()
		expect(document.activeElement).toBe(firstInput)
		expect(host.firstControl.untouched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(0)

		firstInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
		firstInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
		fixture.detectChanges()

		expect(host.firstCtrl.value).toBe('a')
		expect(host.firstControl.untouched).toBe(true)
		expect(host.firstControl.value).toBeNull()
		expect(values).toEqual([])

		outside.focus()
		expect(document.activeElement).toBe(outside)
		expect(host.firstControl.touched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(1)
		expect(host.firstControl.value).toBe('a')
		expect(values).toEqual(['a'])
	})

	it('Select: supports explicit focusout to panel, direct panel exit and option click with updateOn blur', async () => {
		const fixture = TestBed.createComponent(SelectPanelBlurHost)
		const host = fixture.componentInstance
		host.firstCtrl.closeOnSelect = false
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()

		const root: HTMLElement = fixture.nativeElement
		const firstHost = root.querySelector<HTMLElement>('.first-select')
		const firstInput = firstHost?.querySelector<HTMLInputElement>('input')
		const outside = root.querySelector<HTMLButtonElement>('.outside')
		if (!firstHost || !firstInput || !outside) throw new Error('Missing Select host nodes')

		const touchedSpy = vi.spyOn(host.firstControl, 'markAsTouched')
		const values: unknown[] = []
		host.firstControl.valueChanges.subscribe((value) => values.push(value))

		firstInput.focus()
		host.firstCtrl.open = true
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()

		const firstPanel = panelFor(firstHost, '.so-select__panel', 0)
		const optionB = firstPanel.querySelectorAll<HTMLElement>('[role="option"]')[1]
		if (!optionB) throw new Error('Missing Select option')

		// Explicit focusout with panel relatedTarget stays untouched.
		firstInput.dispatchEvent(
			new FocusEvent('focusout', { bubbles: true, relatedTarget: optionB }),
		)
		expect(host.firstControl.untouched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(0)

		// Clicking an option updates the buffered value without touching while the panel stays open.
		optionB.click()
		fixture.detectChanges()
		expect(host.firstCtrl.value).toBe('b')
		expect(host.firstControl.untouched).toBe(true)
		expect(values).toEqual([])

		// Leaving straight from the panel to an external button commits once.
		optionB.focus()
		outside.focus()
		expect(host.firstControl.touched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(1)
		expect(host.firstControl.value).toBe('b')
		expect(values).toEqual(['b'])

		// Closing the panel afterward does not report touched a second time.
		host.firstCtrl.open = false
		fixture.detectChanges()
		expect(touchedSpy).toHaveBeenCalledTimes(1)

		// Single-select option click after real focus into the panel commits when the panel closes.
		host.firstCtrl.closeOnSelect = true
		host.firstControl.reset(null, { emitEvent: false })
		touchedSpy.mockClear()
		values.length = 0

		firstInput.focus()
		host.firstCtrl.open = true
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()

		const optionA = firstPanel.querySelectorAll<HTMLElement>('[role="option"]')[0]
		if (!optionA) throw new Error('Missing Select option A')

		optionA.focus()
		expect(host.firstControl.untouched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(0)

		optionA.click()
		fixture.detectChanges()
		expect(host.firstCtrl.open).toBe(false)
		expect(host.firstControl.touched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(1)
		expect(host.firstControl.value).toBe('a')
		expect(values).toEqual(['a'])
	})

	it('Select: treats another instance panel as outside and keeps null blur and internal moves', async () => {
		const fixture = TestBed.createComponent(SelectPanelBlurHost)
		const host = fixture.componentInstance
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()

		const root: HTMLElement = fixture.nativeElement
		const firstHost = root.querySelector<HTMLElement>('.first-select')
		const secondHost = root.querySelector<HTMLElement>('.second-select')
		const firstInput = firstHost?.querySelector<HTMLInputElement>('input')
		if (!firstHost || !secondHost || !firstInput) throw new Error('Missing Select hosts')

		const touchedSpy = vi.spyOn(host.firstControl, 'markAsTouched')

		host.firstCtrl.open = true
		host.secondCtrl.open = true
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()

		const firstPanel = panelFor(firstHost, '.so-select__panel', 0)
		const secondPanel = panelFor(secondHost, '.so-select__panel', 1)
		expect(firstPanel.getAttribute('data-owner')).not.toBe(
			secondPanel.getAttribute('data-owner'),
		)

		const firstOption = firstPanel.querySelector<HTMLElement>('[role="option"]')
		const secondOption = secondPanel.querySelector<HTMLElement>('[role="option"]')
		if (!firstOption || !secondOption) throw new Error('Missing Select options')

		// Moving inside the same host keeps untouched.
		firstInput.focus()
		firstInput.dispatchEvent(
			new FocusEvent('focusout', { bubbles: true, relatedTarget: firstHost }),
		)
		expect(host.firstControl.untouched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(0)

		// Moving from field into a foreign panel calls onTouched once.
		secondOption.focus()
		expect(host.firstControl.touched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(1)

		// Moving from own panel into a foreign panel calls onTouched once.
		host.firstControl.reset(null, { emitEvent: false })
		touchedSpy.mockClear()
		firstInput.focus()
		firstOption.focus()
		expect(host.firstControl.untouched).toBe(true)
		secondOption.focus()
		expect(host.firstControl.touched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(1)

		// Ordinary blur with relatedTarget === null still calls onTouched from host and panel.
		host.firstControl.reset(null, { emitEvent: false })
		touchedSpy.mockClear()
		firstInput.focus()
		firstInput.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }))
		expect(host.firstControl.touched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(1)

		host.firstControl.reset(null, { emitEvent: false })
		touchedSpy.mockClear()
		firstInput.focus()
		firstOption.focus()
		firstOption.dispatchEvent(
			new FocusEvent('focusout', { bubbles: true, relatedTarget: null }),
		)
		expect(host.firstControl.touched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(1)
	})

	it('DatePicker: keeps untouched across panel focus, keyboard navigation and date selection until exit', async () => {
		const fixture = TestBed.createComponent(DatePickerPanelBlurHost)
		const host = fixture.componentInstance
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()

		const root: HTMLElement = fixture.nativeElement
		const firstHost = root.querySelector<HTMLElement>('.first-picker')
		const segment = firstHost?.querySelector<HTMLElement>('.so-date-input__segment')
		const trigger = firstHost?.querySelector<HTMLButtonElement>('.so-date-picker__trigger')
		const outside = root.querySelector<HTMLButtonElement>('.outside')
		if (!firstHost || !segment || !trigger || !outside) {
			throw new Error('Missing DatePicker host nodes')
		}

		const touchedSpy = vi.spyOn(host.firstControl, 'markAsTouched')
		const values: unknown[] = []
		host.firstControl.valueChanges.subscribe((value) => values.push(value))

		// Focus the field and open the panel: real focus moves to the calendar day in document.body.
		segment.focus()
		trigger.click()
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()

		const firstPanel = panelFor(firstHost, '.so-date-picker__panel', 0)
		expect(firstHost.contains(firstPanel)).toBe(false)
		expect(firstPanel.contains(document.activeElement)).toBe(true)
		expect(host.firstControl.untouched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(0)
		expect(values).toEqual([])

		// Moving focus inside the panel (e.g. paging button and back to grid) keeps untouched.
		const nextMonth = firstPanel.querySelector<HTMLButtonElement>('.so-calendar__next')
		const activeDay = document.activeElement
		if (!nextMonth || !(activeDay instanceof HTMLElement)) {
			throw new Error('Missing calendar controls')
		}

		nextMonth.focus()
		expect(host.firstControl.untouched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(0)

		activeDay.focus()
		activeDay.dispatchEvent(
			new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }),
		)
		fixture.detectChanges()
		expect(host.firstControl.untouched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(0)

		// Selecting a date returns focus to the field and keeps untouched until leaving the field.
		const nextDay = firstPanel.querySelector<HTMLElement>(
			'.so-calendar-item[aria-label*="November 8, 2026"]',
		)
		if (!nextDay) throw new Error('Missing November 8 day cell')

		nextDay.click()
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()

		expect(host.firstCtrl.open).toBe(false)
		expect(host.firstCtrl.value).toBe('2026-11-08')
		expect(firstHost.contains(document.activeElement)).toBe(true)
		expect(host.firstControl.untouched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(0)
		expect(host.firstControl.value).toBe('2026-11-07')
		expect(values).toEqual([])

		// Leaving the field to the outside button commits the chosen date once.
		outside.focus()
		expect(document.activeElement).toBe(outside)
		expect(host.firstControl.touched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(1)
		expect(host.firstControl.value).toBe('2026-11-08')
		expect(values).toEqual(['2026-11-08'])
	})

	it('DatePicker: reports touched once when leaving panel directly, dismissing outside or moving to a foreign panel', async () => {
		const fixture = TestBed.createComponent(DatePickerPanelBlurHost)
		const host = fixture.componentInstance
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()

		const root: HTMLElement = fixture.nativeElement
		const firstHost = root.querySelector<HTMLElement>('.first-picker')
		const secondHost = root.querySelector<HTMLElement>('.second-picker')
		const segment = firstHost?.querySelector<HTMLElement>('.so-date-input__segment')
		const trigger = firstHost?.querySelector<HTMLButtonElement>('.so-date-picker__trigger')
		const outside = root.querySelector<HTMLButtonElement>('.outside')
		if (!firstHost || !secondHost || !segment || !trigger || !outside) {
			throw new Error('Missing DatePicker host nodes')
		}

		const touchedSpy = vi.spyOn(host.firstControl, 'markAsTouched')

		// Direct real focus exit from own panel to outside button.
		segment.focus()
		trigger.click()
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()

		const firstPanel = panelFor(firstHost, '.so-date-picker__panel', 0)
		expect(firstPanel.contains(document.activeElement)).toBe(true)
		expect(host.firstControl.untouched).toBe(true)

		outside.focus()
		expect(host.firstControl.touched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(1)

		host.firstCtrl.open = false
		fixture.detectChanges()
		expect(touchedSpy).toHaveBeenCalledTimes(1)

		// Outside pointerdown dismiss closes the panel without restoring focus and reports touched once.
		host.firstControl.reset('2026-11-07', { emitEvent: false })
		touchedSpy.mockClear()

		segment.focus()
		trigger.click()
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()
		expect(firstPanel.contains(document.activeElement)).toBe(true)
		expect(host.firstControl.untouched).toBe(true)

		outside.dispatchEvent(
			new MouseEvent('pointerdown', { bubbles: true, cancelable: true, button: 0 }),
		)
		outside.focus()
		fixture.detectChanges()
		expect(host.firstCtrl.open).toBe(false)
		expect(host.firstControl.touched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(1)

		// Moving focus from own panel to a second DatePicker's panel calls onTouched once.
		host.firstCtrl.open = true
		host.secondCtrl.open = true
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()

		const secondPanel = panelFor(secondHost, '.so-date-picker__panel', 1)
		const firstDay = firstPanel.querySelector<HTMLElement>('.so-calendar-item[tabindex="0"]')
		const secondDay = secondPanel.querySelector<HTMLElement>('.so-calendar-item[tabindex="0"]')
		if (!firstDay || !secondDay) throw new Error('Missing focused calendar days')

		host.firstControl.reset('2026-11-07', { emitEvent: false })
		touchedSpy.mockClear()

		segment.focus()
		firstDay.focus()
		expect(host.firstControl.untouched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(0)

		secondDay.focus()
		expect(host.firstControl.touched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(1)

		// Moving directly from the field into a foreign DatePicker panel calls onTouched once.
		host.firstControl.reset('2026-11-07', { emitEvent: false })
		touchedSpy.mockClear()

		segment.focus()
		secondDay.focus()
		expect(host.firstControl.touched).toBe(true)
		expect(touchedSpy).toHaveBeenCalledTimes(1)
	})

	it.each([
		{ name: 'Select', hostType: SelectReactive },
		{ name: 'DatePicker', hostType: DatePickerReactive },
	])('$name: removes panel listeners on close and destroy', async ({ hostType }) => {
		const fixture = TestBed.createComponent<ReactiveHost & { ctrl: { open: boolean } }>(
			hostType,
		)
		const host = fixture.componentInstance
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()

		const controlHost = fixture.debugElement.query(
			By.directive(ValueAccessorDirective),
		).nativeElement
		const panel = findOwnPanel(controlHost)
		const tracker = trackFocusListeners(document)
		const touchedSpy = vi.spyOn(host.control, 'markAsTouched')

		try {
			host.ctrl.open = true
			fixture.detectChanges()
			await frame()
			fixture.detectChanges()
			expect(tracker.active()).toBeGreaterThan(0)

			// Closing the panel detaches all focus listeners.
			host.ctrl.open = false
			fixture.detectChanges()
			expect(tracker.active()).toBe(0)

			host.control.reset(null, { emitEvent: false })
			touchedSpy.mockClear()
			panel.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }))
			expect(touchedSpy).toHaveBeenCalledTimes(0)

			// Destroying the component while the panel is open detaches all focus listeners.
			host.ctrl.open = true
			fixture.detectChanges()
			await frame()
			fixture.detectChanges()
			expect(tracker.active()).toBeGreaterThan(0)

			fixture.destroy()
			expect(tracker.active()).toBe(0)

			touchedSpy.mockClear()
			panel.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }))
			expect(touchedSpy).toHaveBeenCalledTimes(0)
		} finally {
			tracker.restore()
		}
	})
})

@Component({
	selector: 'probe-select-initial-open-input',
	imports: [ReactiveFormsModule, angular.TSelectComponent],
	template: `
		<div
			so-select
			class="initial-select"
			[open]="true"
			[closeOnSelect]="false"
			[formControl]="control"
			[items]="items"
		></div>
		<button type="button" class="outside">Outside</button>
	`,
})
class SelectInitialOpenInputHost {
	readonly control = new FormControl<unknown>(null, { updateOn: 'blur' })
	readonly items = [
		{ value: 'a', text: 'Alpha' },
		{ value: 'b', text: 'Beta' },
	]
}

@Component({
	selector: 'probe-select-initial-open-ctrl',
	imports: [ReactiveFormsModule, angular.TSelectComponent],
	template: `
		<div
			so-select
			class="initial-select-ctrl"
			[ctrl]="ctrl"
			[formControl]="control"
			[items]="items"
		></div>
		<button type="button" class="outside">Outside</button>
	`,
})
class SelectInitialOpenCtrlHost {
	readonly ctrl = new core.TSelect({ open: true, closeOnSelect: false })
	readonly control = new FormControl<unknown>(null, { updateOn: 'blur' })
	readonly items = [
		{ value: 'a', text: 'Alpha' },
		{ value: 'b', text: 'Beta' },
	]
}

@Component({
	selector: 'probe-date-picker-initial-open-input',
	imports: [ReactiveFormsModule, angular.TDatePickerComponent],
	template: `
		<div
			so-date-picker
			class="initial-picker"
			[open]="true"
			[closeOnSelect]="false"
			[formControl]="control"
		></div>
		<button type="button" class="outside">Outside</button>
	`,
})
class DatePickerInitialOpenInputHost {
	readonly control = new FormControl<unknown>('2026-11-07', { updateOn: 'blur' })
}

@Component({
	selector: 'probe-date-picker-initial-open-ctrl',
	imports: [ReactiveFormsModule, angular.TDatePickerComponent],
	template: `
		<div so-date-picker class="initial-picker-ctrl" [ctrl]="ctrl" [formControl]="control"></div>
		<button type="button" class="outside">Outside</button>
	`,
})
class DatePickerInitialOpenCtrlHost {
	readonly ctrl = new core.TDatePicker({ open: true, closeOnSelect: false })
	readonly control = new FormControl<unknown>('2026-11-07', { updateOn: 'blur' })
}

describe('initially open portal panel blur', () => {
	it.each([
		{ name: 'Select with [open]="true"', hostType: SelectInitialOpenInputHost },
		{ name: 'Select with initially open ctrl', hostType: SelectInitialOpenCtrlHost },
	])(
		'$name: reports touched once and commits updateOn blur when leaving panel directly',
		async ({ hostType }) => {
			const fixture = TestBed.createComponent<ReactiveHost>(hostType)
			const host = fixture.componentInstance
			fixture.detectChanges()
			await frame()
			fixture.detectChanges()

			const root: HTMLElement = fixture.nativeElement
			const controlHost = fixture.debugElement.query(
				By.directive(ValueAccessorDirective),
			).nativeElement
			const outside = root.querySelector<HTMLButtonElement>('.outside')
			if (!outside) throw new Error('Missing outside button')

			const panel = findOwnPanel(controlHost)
			const optionB = panel.querySelectorAll<HTMLElement>('[role="option"]')[1]
			if (!optionB) throw new Error('Missing Select option B')

			const touchedSpy = vi.spyOn(host.control, 'markAsTouched')
			const values: unknown[] = []
			host.control.valueChanges.subscribe((value) => values.push(value))

			// Focus enters the initially open panel directly without visiting the host first.
			optionB.focus()
			expect(document.activeElement).toBe(optionB)
			expect(controlHost.contains(panel)).toBe(false)
			expect(host.control.untouched).toBe(true)
			expect(touchedSpy).toHaveBeenCalledTimes(0)

			optionB.click()
			fixture.detectChanges()
			expect(host.control.untouched).toBe(true)
			expect(values).toEqual([])

			outside.focus()
			expect(document.activeElement).toBe(outside)
			expect(host.control.touched).toBe(true)
			expect(touchedSpy).toHaveBeenCalledTimes(1)
			expect(host.control.value).toBe('b')
			expect(values).toEqual(['b'])
		},
	)

	it.each([
		{ name: 'DatePicker with [open]="true"', hostType: DatePickerInitialOpenInputHost },
		{ name: 'DatePicker with initially open ctrl', hostType: DatePickerInitialOpenCtrlHost },
	])(
		'$name: reports touched once and commits updateOn blur when leaving panel directly',
		async ({ hostType }) => {
			const fixture = TestBed.createComponent<ReactiveHost>(hostType)
			const host = fixture.componentInstance
			fixture.detectChanges()
			await frame()
			fixture.detectChanges()
			await frame()
			fixture.detectChanges()

			const root: HTMLElement = fixture.nativeElement
			const controlHost = fixture.debugElement.query(
				By.directive(ValueAccessorDirective),
			).nativeElement
			const outside = root.querySelector<HTMLButtonElement>('.outside')
			if (!outside) throw new Error('Missing outside button')

			const panel = findOwnPanel(controlHost)
			const nextDay = panel.querySelector<HTMLElement>(
				'.so-calendar-item[aria-label*="November 8, 2026"]',
			)
			if (!nextDay) throw new Error('Missing November 8 day cell')

			const touchedSpy = vi.spyOn(host.control, 'markAsTouched')
			const values: unknown[] = []
			host.control.valueChanges.subscribe((value) => values.push(value))

			// Focus enters the initially open panel directly without visiting the host first.
			nextDay.focus()
			expect(document.activeElement).toBe(nextDay)
			expect(controlHost.contains(panel)).toBe(false)
			expect(host.control.untouched).toBe(true)
			expect(touchedSpy).toHaveBeenCalledTimes(0)

			nextDay.click()
			fixture.detectChanges()
			expect(host.control.untouched).toBe(true)
			expect(values).toEqual([])

			outside.focus()
			expect(document.activeElement).toBe(outside)
			expect(host.control.touched).toBe(true)
			expect(touchedSpy).toHaveBeenCalledTimes(1)
			expect(host.control.value).toBe('2026-11-08')
			expect(values).toEqual(['2026-11-08'])
		},
	)

	it.each([
		{ name: 'Select', hostType: SelectInitialOpenCtrlHost },
		{ name: 'DatePicker', hostType: DatePickerInitialOpenCtrlHost },
	])('$name: detaches initially open panel listeners on close', async ({ hostType }) => {
		const fixture = TestBed.createComponent<ReactiveHost & { ctrl: { open: boolean } }>(
			hostType,
		)
		const host = fixture.componentInstance
		fixture.detectChanges()
		await frame()
		fixture.detectChanges()

		const controlHost = fixture.debugElement.query(
			By.directive(ValueAccessorDirective),
		).nativeElement
		const panel = findOwnPanel(controlHost)
		const touchedSpy = vi.spyOn(host.control, 'markAsTouched')

		host.ctrl.open = false
		fixture.detectChanges()
		host.control.reset(null, { emitEvent: false })
		touchedSpy.mockClear()

		panel.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: null }))
		expect(touchedSpy).toHaveBeenCalledTimes(0)
	})
})
