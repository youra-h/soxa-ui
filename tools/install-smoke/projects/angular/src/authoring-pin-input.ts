/** Compile and render PinInput using only the installed authoring entry. */
import { ChangeDetectionStrategy, Component } from '@angular/core'
import type { IPinInput } from '@soxa-ui/core'
import { AttributesDirective } from '@soxa-ui/angular'
import {
	FieldTextDirective,
	TPinInputSurface,
	setupPinInput,
	pinInputTemplate,
	provideElevator,
} from '@soxa-ui/angular/authoring'

@Component({
	selector: 'div[authored-pin-input]',
	imports: [AttributesDirective, FieldTextDirective],
	providers: [provideElevator()],
	changeDetection: ChangeDetectionStrategy.OnPush,
	template: pinInputTemplate,
})
export class AuthoredPinInput extends TPinInputSurface<IPinInput> {
	constructor() {
		super(setupPinInput, { strategy: 'host', sets: ['attrs', 'aria', 'dataset'] })
	}
}
