import { AuthoredPinInput } from '../authoring-pin-input'
import { Component, signal } from '@angular/core'
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms'
import {
	TButtonComponent,
	TDatePickerComponent,
	TDialogComponent,
	TInputComponent,
	TSelectComponent,
	TTableComponent,
} from '@soxa-ui/angular'

@Component({
	selector: 'app-root',
	imports: [
		AuthoredPinInput,
		FormsModule,
		ReactiveFormsModule,
		TButtonComponent,
		TDatePickerComponent,
		TDialogComponent,
		TInputComponent,
		TSelectComponent,
		TTableComponent,
	],
	template: `
		<main>
			<div authored-pin-input [length]="4" aria_label="Verification code"></div>
			<button so-button text="Open dialog" variant="accent" (click)="open.set(true)"></button>
			<div so-dialog [visible]="open()" (soChangeVisible)="open.set($event.newValue)">
				<span slot="title">Settings</span>
				<p>Dialog content</p>
			</div>
			<div so-input [formControl]="name" placeholder="Name" aria_label="Name"></div>
			<div
				so-select
				[(ngModel)]="city"
				placeholder="City"
				aria_label="City"
				[items]="cities"
			></div>
			<div so-table aria_label="Staff" [columns]="columns" [items]="rows"></div>
			<div so-date-picker aria_label="Date"></div>
		</main>
	`,
})
export class App {
	protected readonly open = signal(false)
	protected readonly name = new FormControl('Anna', { nonNullable: true })
	protected readonly city = signal('kzn')

	protected readonly cities = [
		{ value: 'kzn', text: 'Kazan' },
		{ value: 'msk', text: 'Moscow' },
		{ value: 'oms', text: 'Omsk' },
	]

	protected readonly columns = [
		{ field: 'name', text: 'Name', rowHeader: true },
		{ field: 'age', text: 'Age', align: 'end' as const },
	]

	protected readonly rows = [
		{ data: { name: 'Anna', age: 30 } },
		{ data: { name: 'Boris', age: 41 } },
	]
}
