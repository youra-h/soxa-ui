import { Component, ChangeDetectionStrategy } from '@angular/core'
import { NgTemplateOutlet } from '@angular/common'
import type { IPagination } from '@soxa-ui/core'
import { requestPaginationPage, submitPaginationPage } from '@soxa-ui/plugins'
import {
	AttributesDirective,
	RoleIconDirective,
	SlotDirective,
	provideElevator,
} from '../../adapter'
import { TButtonComponent } from '../button'
import { TIconComponent } from '../icon'
import { TInputComponent } from '../input'
import { TPopoverComponent } from '../popover'
import { TPaginationItemComponent } from './item'
import { TPaginationSurface } from '../../generated/pagination.metadata'
import { setupPagination } from './setup.component'

export const paginationTemplateImports = [TPaginationItemComponent] as const

/**
 * Постраничная навигация: стрелка «назад», список страниц, стрелка «вперёд».
 * Имя корню (`aria_label`) даёт приложение: что листают, знает только оно.
 */
@Component({
	selector: 'nav[so-pagination], [so-pagination]',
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
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './pagination.component.html',
})
export class TPaginationComponent extends TPaginationSurface<IPagination> {
	protected readonly requestPaginationPage = requestPaginationPage
	protected readonly submitPaginationPage = submitPaginationPage

	constructor() {
		super((ctrl, inputs) => setupPagination(ctrl, inputs, this.engine), { strategy: 'host' })
	}
}
