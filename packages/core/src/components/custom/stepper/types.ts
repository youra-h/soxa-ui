import type { TThemeRegistry } from '../../../common'
import type {
	IValueControl,
	IValueControlProps,
	TValueControlVariantEvents,
} from '../../base/value-control'
import type { TOrientation, TValuePayload } from '../../../common'
import type { IStepperCollectionProps } from './collection/types'

/** Color variants supplied by the theme for Stepper. */
export interface IStepperVariants extends TThemeRegistry {}

export type TStepperVariant = Extract<keyof IStepperVariants, string>

export type TStepperValue = string | number | undefined

export interface IStepperProps extends IValueControlProps<TStepperValue>, IStepperCollectionProps {
	variant?: TStepperVariant
	/** Constrain forward navigation to the first incomplete step. */
	linear?: boolean
	/** Whether step headers are buttons. Explicit Previous and Next actions still work. */
	interactive?: boolean
	orientation?: TOrientation
}

export type TStepperEvents = TValueControlVariantEvents<
	TStepperValue,
	TStepperVariant | undefined
> & {
	'change:linear': (payload: TValuePayload<boolean>) => void
	'change:interactive': (payload: TValuePayload<boolean>) => void
	'change:orientation': (payload: TValuePayload<TOrientation>) => void
}

export interface IStepper extends IValueControl<TStepperValue, IStepperProps, TStepperEvents> {
	linear: boolean
	interactive: boolean
	orientation: TOrientation
}
