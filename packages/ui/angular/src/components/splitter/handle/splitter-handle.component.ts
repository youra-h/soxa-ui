import { Component, ChangeDetectionStrategy } from '@angular/core'
import { NgTemplateOutlet } from '@angular/common'
import type { ISplitterHandle } from '@soxa-ui/core'
import { TSplitterHandleSurface } from '../../../generated/splitter-handle.metadata'
import { setupSplitterHandle } from './setup.component'

@Component({
	selector: '[so-splitter-handle]',
	imports: [NgTemplateOutlet],
	changeDetection: ChangeDetectionStrategy.OnPush,
	templateUrl: './splitter-handle.component.html',
})
export class TSplitterHandleComponent extends TSplitterHandleSurface<ISplitterHandle> {
	constructor() {
		super(setupSplitterHandle, { strategy: 'host' })
	}
}
