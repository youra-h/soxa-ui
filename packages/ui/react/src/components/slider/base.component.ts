import type { HTMLAttributes } from 'react'
import type { ISlider } from '@soxa-ui/core'
import type { SliderCollectionDescriptor, SliderDescriptor } from '@soxa-ui/setup'
import type { EventProps, TDomAttributes, UseDomProps } from '../../types'

export type SliderEventProps = EventProps<typeof SliderDescriptor> &
	EventProps<typeof SliderCollectionDescriptor>

export type SliderAttributes = TDomAttributes<
	typeof SliderDescriptor,
	HTMLAttributes<HTMLElement>,
	SliderEventProps
>

export type SliderProps = UseDomProps<typeof SliderDescriptor, ISlider, SliderEventProps>
