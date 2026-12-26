import type { HTMLAttributes } from 'react'
import type { ISliderItem } from '@soxa-ui/core'
import type { SliderCollectionItemDescriptor, SliderItemDescriptor } from '@soxa-ui/setup'
import type { EventProps, TDomAttributes, UseDomProps } from '../../../types'

export type SliderItemEventProps = EventProps<typeof SliderItemDescriptor> &
	EventProps<typeof SliderCollectionItemDescriptor>

export type SliderItemAttributes = TDomAttributes<
	typeof SliderItemDescriptor,
	HTMLAttributes<HTMLElement>,
	SliderItemEventProps
>

export type SliderItemProps = UseDomProps<
	typeof SliderItemDescriptor,
	ISliderItem,
	SliderItemEventProps
>
