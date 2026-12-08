import type { IPinInput } from '@soxa-ui/core'
import type { PinInputDescriptor } from '@soxa-ui/setup'
import type { EventProps, TDomAttributes, TFieldAttributes, UseDomProps } from '../../types'

export type PinInputEventProps = EventProps<typeof PinInputDescriptor>

export type PinInputAttributes = TDomAttributes<
	typeof PinInputDescriptor,
	PinInputEventProps,
	TFieldAttributes
>

export type PinInputProps = UseDomProps<
	typeof PinInputDescriptor,
	IPinInput,
	PinInputEventProps,
	TFieldAttributes
>
