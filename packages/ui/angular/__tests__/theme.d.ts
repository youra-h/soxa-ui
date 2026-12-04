/**
 * Фикстура темы: реестры значений оформления для тестов (корневой
 * `AGENTS.md`, «Оформление: значения объявляет тема»). Та же, что в
 * `packages/core/__tests__/theme.d.ts`.
 *
 * Имена условные и намеренно не совпадают с именами oren. Фикстура открывает
 * их всей программе типов — и шаблонам `src/components` тоже, потому что у
 * пакетного `tsconfig.json` нет `include`. С именами oren `view="plain"` в
 * разметке компонента прошёл бы «Типы — Angular»; с условными он не
 * компилируется, как и должно быть: значения темы разметка не передаёт.
 */
export {}

declare module '@soxa-ui/core' {
	interface IAccordionVariants {
		brand: true
		danger: true
	}
	interface IAlertVariants {
		brand: true
		danger: true
	}
	interface IAvatarVariants {
		brand: true
		danger: true
	}
	interface IBadgeVariants {
		brand: true
		danger: true
	}
	interface IBreadcrumbsVariants {
		brand: true
		danger: true
	}
	interface IButtonVariants {
		brand: true
		danger: true
	}
	interface ICalendarVariants {
		brand: true
		danger: true
	}
	interface ICheckBoxVariants {
		brand: true
		danger: true
	}
	interface ICodeBlockVariants {
		brand: true
		danger: true
	}
	interface IDateInputVariants {
		brand: true
		danger: true
	}
	interface IDatePickerVariants {
		brand: true
		danger: true
	}
	interface IFieldVariants {
		brand: true
		danger: true
	}
	interface IFileUploadVariants {
		brand: true
		danger: true
	}
	interface IInputVariants {
		brand: true
		danger: true
	}
	interface ILabelVariants {
		brand: true
		danger: true
	}
	interface IListBoxVariants {
		brand: true
		danger: true
	}
	interface IMenuVariants {
		brand: true
		danger: true
	}
	interface INumberInputVariants {
		brand: true
		danger: true
	}
	interface IPaginationVariants {
		brand: true
		danger: true
	}
	interface IProgressLinearVariants {
		brand: true
		danger: true
	}
	interface IProgressSpinnerVariants {
		brand: true
		danger: true
	}
	interface IRadioGroupVariants {
		brand: true
		danger: true
	}
	interface IRatingVariants {
		brand: true
		danger: true
	}
	interface IScrollerVariants {
		brand: true
		danger: true
	}
	interface ISelectVariants {
		brand: true
		danger: true
	}
	interface ISkeletonVariants {
		brand: true
		danger: true
	}
	interface ISliderVariants {
		brand: true
		danger: true
	}
	interface IStepperVariants {
		brand: true
		danger: true
	}
	interface ISwitchVariants {
		brand: true
		danger: true
	}
	interface ITableVariants {
		brand: true
		danger: true
	}
	interface ITabsVariants {
		brand: true
		danger: true
	}
	interface ITagsVariants {
		brand: true
		danger: true
	}
	interface ITextareaVariants {
		brand: true
		danger: true
	}
	interface ITreeVariants {
		brand: true
		danger: true
	}
	interface ISidebarItemVariants {
		brand: true
		danger: true
	}
	interface IAlertViews {
		solid: true
		hollow: true
	}

	interface IButtonViews {
		solid: true
		ghost: true
	}
	interface IAccordionViews {
		solid: true
		ghost: true
	}
	interface IListBoxViews {
		solid: true
		ghost: true
	}
	interface ITagsViews {
		solid: true
		ghost: true
	}

	interface ITabsViews {
		pills: true
		cards: true
	}

	interface ICheckBoxViews {
		bare: true
		boxed: true
	}

	interface IRadioGroupViews {
		pip: true
		halo: true
	}

	interface ISkeletonShapes {
		square: true
		pill: true
	}

	interface ISkeletonAnimations {
		shimmer: true
		blink: true
	}
}
