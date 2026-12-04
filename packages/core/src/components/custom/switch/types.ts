import type { TThemeRegistry } from '../../../common'
import type {
	IInputControl,
	IInputControlProps,
	TInputControlVariantEvents,
} from '../../base/input-control'

/** Color variants supplied by the theme for Switch. */
export interface ISwitchVariants extends TThemeRegistry {}

export type TSwitchVariant = Extract<keyof ISwitchVariants, string>

export interface ISwitchProps extends IInputControlProps<boolean | undefined> {
	variant?: TSwitchVariant
}

export type TSwitchEvents = TInputControlVariantEvents<
	boolean | undefined,
	TSwitchVariant | undefined
> & {}

export interface ISwitch extends IInputControl<boolean | undefined, ISwitchProps, TSwitchEvents> {
	/** Переключает состояние компонента */
	toggle(): void
}
