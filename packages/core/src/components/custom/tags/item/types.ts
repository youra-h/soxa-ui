import type { TTagsVariant } from '../types'
import type {
	IValueControl,
	IValueControlProps,
	TValueControlVariantEvents,
} from '../../../base/value-control'
import type { TChangeEvent, TValuePayload, TAria, TAriaAttributes } from '../../../../common'
import type { ITagsCollectionItemProps } from '../collection/types'

export type TTagsItemEvents = TValueControlVariantEvents<
	string | number,
	TTagsVariant | undefined
> & {
	/** change:text */
	'change:text': (payload: TValuePayload<string>) => void
	/** Запись своего `text` — подправить или отменить (`TChangeEvent`) */
	'change:text:before': (e: TChangeEvent<string>) => void
	/** change:closable */
	'change:closable': (payload: TValuePayload<boolean | undefined>) => void
	/** Запись своего `closable` — подправить или отменить (`TChangeEvent`) */
	'change:closable:before': (e: TChangeEvent<boolean | undefined>) => void
	/** change:closeAria — набор атрибутов кнопки закрытия изменился */
	'change:closeAria': (payload: TValuePayload<TAriaAttributes>) => void
	/** The encompassing tag container attributes changed. */
	'change:rootAria': (payload: TValuePayload<TAriaAttributes>) => void
}

export interface ITagsItemProps
	extends IValueControlProps<string | number>, ITagsCollectionItemProps {
	variant?: TTagsVariant
	/** Текст тега */
	text?: string
	/** Можно ли закрыть тег (undefined = наследовать от родителя TTags) */
	closable?: boolean
}

export interface ITagsItem<
	TProps extends ITagsItemProps = ITagsItemProps,
	TEvents extends TTagsItemEvents = TTagsItemEvents,
> extends IValueControl<string | number, TProps, TEvents> {
	/** Текст тега */
	text: string
	/** Можно ли закрыть тег (undefined = наследовать от родителя TTags) */
	closable?: boolean | undefined
	/**
	 * Атрибуты кнопки закрытия — живой набор, как `aria` строки: имя с текстом
	 * тега от локали пишет плагин имён, `tabindex` — коллекция
	 */
	readonly closeAria: TAria
	/** Attributes of the container around the row and remove button. */
	readonly rootAria: TAria
}
