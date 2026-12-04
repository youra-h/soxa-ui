import type {
	IComponentView,
	IComponentViewProps,
	TComponentViewEvents,
} from '../../base/component-view'
import type { TChangeEvent, TThemeRegistry, TValuePayload } from '../../../common'

/** Color variants supplied by the theme for Skeleton. */
export interface ISkeletonVariants extends TThemeRegistry {}

export type TSkeletonVariant = Extract<keyof ISkeletonVariants, string>

/** Реестр форм заглушки. Значения объявляет тема (см. `TThemeRegistry`). */
export interface ISkeletonShapes extends TThemeRegistry {}

export type TSkeletonShape = Extract<keyof ISkeletonShapes, string>

/** Реестр анимаций заглушки. Значения объявляет тема (см. `TThemeRegistry`). */
export interface ISkeletonAnimations extends TThemeRegistry {}

export type TSkeletonAnimation = Extract<keyof ISkeletonAnimations, string>

export interface ISkeletonProps extends IComponentViewProps {
	/** Форма заглушки. Не задана — модификатора нет, заглушка выглядит формой темы по умолчанию */
	shape?: TSkeletonShape
	/** Анимация заглушки. Не задана — модификатора нет, как и у `shape` */
	animation?: TSkeletonAnimation
	variant?: TSkeletonVariant
	width?: number | string
	height?: number | string
}

export type TSkeletonEvents = TComponentViewEvents & {
	'change:variant': (payload: TValuePayload<TSkeletonVariant | undefined>) => void
	/** Запись своего `variant` — подправить или отменить (`TChangeEvent`) */
	'change:variant:before': (e: TChangeEvent<TSkeletonVariant | undefined>) => void
	'change:shape': (payload: TValuePayload<TSkeletonShape | undefined>) => void
	'change:animation': (payload: TValuePayload<TSkeletonAnimation | undefined>) => void
	'change:width': (payload: TValuePayload<number | string>) => void
	'change:height': (payload: TValuePayload<number | string>) => void
}

export interface ISkeleton extends IComponentView<ISkeletonProps, TSkeletonEvents> {
	shape: TSkeletonShape | undefined
	animation: TSkeletonAnimation | undefined
	variant: TSkeletonVariant | undefined
	width: number | string
	height: number | string
}
