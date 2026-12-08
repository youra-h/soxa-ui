import type { TClosedComponent } from '../../adapter'
import PinInputComponent from './PinInput.vue'

export { default as BasePinInput, emitsPinInput, propsPinInput } from './base.component'

export const PinInput: TClosedComponent<typeof PinInputComponent> = PinInputComponent
