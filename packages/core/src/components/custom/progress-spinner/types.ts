import type { TThemeRegistry } from '../../../common'
import type { IProgress, IProgressProps, TProgressVariantEvents } from '../../base/progress'

/** Color variants supplied by the theme for ProgressSpinner. */
export interface IProgressSpinnerVariants extends TThemeRegistry {}

export type TProgressSpinnerVariant = Extract<keyof IProgressSpinnerVariants, string>

/**
 * CSS-переменные корня — и только они: доля готового числом от 0 до 1, без
 * единиц. Дорожку, дугу и бег рисует тема.
 */
export type TProgressSpinnerStyle = Record<`--${string}`, string>

export type TProgressSpinnerEvents = TProgressVariantEvents<TProgressSpinnerVariant | undefined>

export interface IProgressSpinnerProps extends IProgressProps {
	variant?: TProgressSpinnerVariant
}

export interface IProgressSpinner extends IProgress<IProgressSpinnerProps, TProgressSpinnerEvents> {
	/**
	 * `--so-progress-spinner-fraction` — доля готового числом, прижатая к 0–1.
	 * Пока кольцо бежит, переменной нет
	 */
	readonly fractionStyle: TProgressSpinnerStyle
}
