/**
 * Фикстура темы: реестры значений оформления для тестов (AGENTS.md,
 * «Оформление: значения объявляет тема»).
 *
 * Имена условные и намеренно не совпадают с именами oren. Фикстура открывает
 * их всей программе типов — и коду `src` в ней тоже. С именами oren ядро
 * могло бы снова завести `variant: 'normal'` умолчанием, и «Типы — Core»
 * этого бы не заметили; с условными такое умолчание не компилируется.
 *
 * Что ядро само не объявляет ни одного значения, стережёт
 * `theme-registries.spec.ts`: тип значения равен ровно именам отсюда.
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

	interface IAvatarShapes {
		rounded: true
	}
	interface IBadgeViews {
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

	interface IBackdropViews {
		clear: true
		frosted: true
	}

	interface ISplitterViews {
		grooved: true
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
