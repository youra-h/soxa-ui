import { PinInputDescriptor } from '@soxa-ui/setup'
import type { IPinInput } from '@soxa-ui/core'
import { ElementBase, defineElement } from '../../adapter'
import type { TElementClassOf, TElementType } from '../../adapter'
import { pinInputTemplate } from './pin-input.template'
import { setupPinInput } from './setup.component'

export const TPinInputElement: TElementClassOf<
	typeof HTMLDivElement,
	typeof PinInputDescriptor,
	IPinInput
> = ElementBase(HTMLDivElement, {
	descriptor: PinInputDescriptor,
	template: pinInputTemplate,
	root: { strategy: 'host', sets: ['attrs', 'aria', 'dataset'] },
	setup: setupPinInput,
})

defineElement('so-pin-input', TPinInputElement, 'div')

export type TPinInputElementProps = TElementType<typeof TPinInputElement>
