import { useEmits, useProps } from '../../adapter'
import type { TEmits, TProps, UseProps } from '../../types/common'
import { PinInputDescriptor } from '@soxa-ui/setup'
import type { IPinInput } from '@soxa-ui/core'

export const emitsPinInput: TEmits = useEmits(PinInputDescriptor())

export const propsPinInput: TProps = useProps(PinInputDescriptor()) as TProps

export type PinInputProps = UseProps<typeof PinInputDescriptor, IPinInput>

export default {
	name: 'BasePinInput',
	emits: emitsPinInput,
	props: propsPinInput,
}
