import { Component, ChangeDetectionStrategy } from '@angular/core'
import { NgTemplateOutlet } from '@angular/common'
import type { IStepperItem } from '@soxa-ui/core'
import { AttributesDirective, RoleIconDirective } from '../../../adapter'
import { TIconComponent } from '../../icon'
import { TStepperItemSurface } from '../../../generated/stepper-item.metadata'
import { setupStepperItem } from './setup.component'

@Component({
	selector: 'li[so-stepper-item], [so-stepper-item]',
	imports: [NgTemplateOutlet, AttributesDirective, RoleIconDirective, TIconComponent],
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './stepper-item.component.html',
})
export class TStepperItemComponent extends TStepperItemSurface<IStepperItem> {
	constructor() {
		super(setupStepperItem, { strategy: 'host', sets: ['dataset'], control: true })
	}
}
