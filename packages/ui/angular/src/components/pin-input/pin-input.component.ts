import { Component, ChangeDetectionStrategy } from '@angular/core'
import type { IPinInput } from '@soxa-ui/core'
import { AttributesDirective, FieldTextDirective, provideElevator } from '../../adapter'
import { TPinInputSurface } from '../../generated/pin-input.metadata'
import { setupPinInput } from './setup.component'
@Component({
	selector: 'div[so-pin-input], [so-pin-input]',
	imports: [AttributesDirective, FieldTextDirective],
	providers: [provideElevator()],
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './pin-input.component.html',
})
export class TPinInputComponent extends TPinInputSurface<IPinInput> {
	constructor() {
		super(setupPinInput, { strategy: 'host', sets: ['attrs', 'aria', 'dataset'] })
	}
}
