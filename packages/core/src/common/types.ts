import type { IAccordionVariants } from '../components/custom/accordion/types'
import type { IAlertVariants } from '../components/custom/alert/types'
import type { IAvatarVariants } from '../components/custom/avatar/types'
import type { IBadgeVariants } from '../components/custom/badge/types'
import type { IBreadcrumbsVariants } from '../components/custom/breadcrumbs/types'
import type { IButtonVariants } from '../components/custom/button/types'
import type { ICalendarVariants } from '../components/custom/calendar/types'
import type { ICheckBoxVariants } from '../components/custom/check-box/types'
import type { ICodeBlockVariants } from '../components/custom/code-block/types'
import type { IDateInputVariants } from '../components/custom/date-input/types'
import type { IDatePickerVariants } from '../components/custom/date-picker/types'
import type { IFieldVariants } from '../components/custom/field/types'
import type { IFileUploadVariants } from '../components/custom/file-upload/types'
import type { IInputVariants } from '../components/custom/input/types'
import type { ILabelVariants } from '../components/custom/label/types'
import type { IListBoxVariants } from '../components/custom/list-box/types'
import type { IMenuVariants } from '../components/custom/menu/types'
import type { INumberInputVariants } from '../components/custom/number-input/types'
import type { IPaginationVariants } from '../components/custom/pagination/types'
import type { IProgressLinearVariants } from '../components/custom/progress-linear/types'
import type { IProgressSpinnerVariants } from '../components/custom/progress-spinner/types'
import type { IRadioGroupVariants } from '../components/custom/radio-group/types'
import type { IRatingVariants } from '../components/custom/rating/types'
import type { IScrollerVariants } from '../components/custom/scroller/types'
import type { ISelectVariants } from '../components/custom/select/types'
import type { ISkeletonVariants } from '../components/custom/skeleton/types'
import type { ISliderVariants } from '../components/custom/slider/types'
import type { IStepperVariants } from '../components/custom/stepper/types'
import type { ISwitchVariants } from '../components/custom/switch/types'
import type { ITableVariants } from '../components/custom/table/types'
import type { ITabsVariants } from '../components/custom/tabs/types'
import type { ITagsVariants } from '../components/custom/tags/types'
import type { ITextareaVariants } from '../components/custom/textarea/types'
import type { ITreeVariants } from '../components/custom/tree/types'
import type { ISidebarItemVariants } from '../components/custom/sidebar/types'

export type TConstructor<T = object> = new (...args: any[]) => T

export type TAbstractConstructor<T = object> = abstract new (...args: any[]) => T

/**
 * Основа реестра значений оформления — набора, который объявляет тема, а не
 * библиотека (AGENTS.md, «Оформление: значения объявляет тема»).
 *
 * Реестр — интерфейс на одно свойство (`IComponentVariants`, `IButtonViews`),
 * а тип значения — его ключи: `Extract<keyof IButtonViews, string>`. В ядре
 * реестр пуст, и тип значения — `never`: у темы без дополнительных видов
 * значений просто нет, модификатора нет, и блок выглядит видом по умолчанию.
 * Тема дополняет модуль в своём `index.d.ts`:
 *
 * ```ts
 * declare module '@soxa-ui/core' {
 * 	interface IButtonViews {
 * 		plain: true
 * 	}
 * }
 * ```
 *
 * Значение ключа не читается никем — важны только имена. Проверка у значений
 * только типовая: в рантайме значение уходит в класс строкой
 * (`so-button--view-plain`), и его набор ядру знать незачем.
 *
 * Реестр наследует эту основу, а не пуст сам по себе: так он читается как
 * именованная точка расширения, а не как случайный `{}`.
 */
export type TThemeRegistry = Record<never, true>

/** Aggregate of component variant registries for shared base layers. Themes extend each component. */
export interface IComponentVariants
	extends
		TThemeRegistry,
		IAccordionVariants,
		IAlertVariants,
		IAvatarVariants,
		IBadgeVariants,
		IBreadcrumbsVariants,
		IButtonVariants,
		ICalendarVariants,
		ICheckBoxVariants,
		ICodeBlockVariants,
		IDateInputVariants,
		IDatePickerVariants,
		IFieldVariants,
		IFileUploadVariants,
		IInputVariants,
		ILabelVariants,
		IListBoxVariants,
		IMenuVariants,
		INumberInputVariants,
		IPaginationVariants,
		IProgressLinearVariants,
		IProgressSpinnerVariants,
		IRadioGroupVariants,
		IRatingVariants,
		IScrollerVariants,
		ISelectVariants,
		ISkeletonVariants,
		ISliderVariants,
		IStepperVariants,
		ISwitchVariants,
		ITableVariants,
		ITabsVariants,
		ITagsVariants,
		ITextareaVariants,
		ITreeVariants,
		ISidebarItemVariants {}

export type TComponentVariant = Extract<keyof IComponentVariants, string>

/**
 * Шкала размеров, по возрастанию — на порядок опирается `shiftSize`.
 *
 * Единственное перечисление, объявленное массивом, а не union'ом, и на то есть
 * причина: значения нужны ядру **в рантайме**. Раньше их было два — union здесь
 * и приватный `SIZE_SCALE` в `utility/size.ts`, две руками набранные копии
 * одних и тех же пяти строк.
 *
 * Остальные перечисления библиотеки (`TTabsAlignment`, `TListIndicator`, …)
 * остаются обычными union'ами: рантайм-потребителей у них в библиотеке нет, а
 * списки значений нужны только стенду — он и держит их у себя, со сверкой на
 * компиляции. Класть их в ядро значило бы усложнять компоненты ради
 * инструмента.
 *
 * Значения оформления (`TComponentVariant`, `TButtonView`, …) — не перечисления
 * библиотеки вовсе: их набор объявляет тема, см. `TThemeRegistry`.
 */
export const COMPONENT_SIZES = ['sm', 'normal', 'lg', 'xl', '2xl'] as const

export type TComponentSize = (typeof COMPONENT_SIZES)[number]

/**
 * A completed property change. Values keep their object identities: no deep
 * cloning or freezing is performed. Mutable values are not historical copies.
 * Collections and markup sets supply shallow boundary snapshots of their
 * containers; the objects stored inside them keep their original references.
 */
export type TValuePayload<TValue> = {
	newValue: TValue
	oldValue: TValue
}

export type TOrientation = 'horizontal' | 'vertical'

export type TScrollBehavior = 'none' | 'instant' | 'smooth'
