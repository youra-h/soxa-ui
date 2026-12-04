import type { TComponentVariant } from '../../../common'
import type { TChangeEvent, TComponentSize, TValuePayload } from '../../../common'
import type { IComponentView, IComponentViewProps, TComponentViewEvents } from '../component-view'

export type TStylableEvents = TStylableVariantEvents

export type TStylableVariantEvents<
	TVariant extends TComponentVariant | undefined = TComponentVariant | undefined,
> = TComponentViewEvents & {
	/** change:size */
	'change:size': (payload: TValuePayload<TComponentSize>) => void
	/** Запись своего `size` — подправить или отменить (`TChangeEvent`) */
	'change:size:before': (e: TChangeEvent<TComponentSize>) => void
	/** change:variant */
	'change:variant': (payload: TValuePayload<TVariant>) => void
	/** Запись своего `variant` — подправить или отменить (`TChangeEvent`) */
	'change:variant:before': (e: TChangeEvent<TVariant>) => void
}

export interface IStylableProps extends IComponentViewProps {
	size?: TComponentSize
	/** Вариант темы. Не задан — модификатора нет, компонент выглядит вариантом темы по умолчанию */
	variant?: TComponentVariant
}

export interface IStylable<
	TProps extends IStylableProps = IStylableProps,
	TEvents extends Record<string, (...args: any) => any> = TStylableEvents,
> extends IComponentView<TProps, TEvents> {
	size: TComponentSize
	variant: TProps['variant']
}
