import type { variants } from '@soxa-ui/theme-burg/variants'

export {}

declare module '@soxa-ui/core' {
	interface IAccordionVariants extends Record<(typeof variants)['accordion'][number], true> {}
	interface IAlertVariants extends Record<(typeof variants)['alert'][number], true> {}
	interface IAvatarVariants extends Record<(typeof variants)['avatar'][number], true> {}
	interface IBadgeVariants extends Record<(typeof variants)['badge'][number], true> {}
	interface IBreadcrumbsVariants extends Record<(typeof variants)['breadcrumbs'][number], true> {}
	interface IButtonVariants extends Record<(typeof variants)['button'][number], true> {}
	interface ICalendarVariants extends Record<(typeof variants)['calendar'][number], true> {}
	interface ICheckBoxVariants extends Record<(typeof variants)['check-box'][number], true> {}
	interface ICodeBlockVariants extends Record<(typeof variants)['code-block'][number], true> {}
	interface IDateInputVariants extends Record<(typeof variants)['date-input'][number], true> {}
	interface IDatePickerVariants extends Record<(typeof variants)['date-picker'][number], true> {}
	interface IFieldVariants extends Record<(typeof variants)['field'][number], true> {}
	interface IFileUploadVariants extends Record<(typeof variants)['file-upload'][number], true> {}
	interface IInputVariants extends Record<(typeof variants)['input'][number], true> {}
	interface ILabelVariants extends Record<(typeof variants)['label'][number], true> {}
	interface IListBoxVariants extends Record<(typeof variants)['list-box'][number], true> {}
	interface IMenuVariants extends Record<(typeof variants)['menu'][number], true> {}
	interface INumberInputVariants extends Record<
		(typeof variants)['number-input'][number],
		true
	> {}
	interface IPaginationVariants extends Record<(typeof variants)['pagination'][number], true> {}
	interface IProgressLinearVariants extends Record<
		(typeof variants)['progress-linear'][number],
		true
	> {}
	interface IProgressSpinnerVariants extends Record<
		(typeof variants)['progress-spinner'][number],
		true
	> {}
	interface IRadioGroupVariants extends Record<(typeof variants)['radio-group'][number], true> {}
	interface IRatingVariants extends Record<(typeof variants)['rating'][number], true> {}
	interface IScrollerVariants extends Record<(typeof variants)['scroller'][number], true> {}
	interface ISelectVariants extends Record<(typeof variants)['select'][number], true> {}
	interface ISkeletonVariants extends Record<(typeof variants)['skeleton'][number], true> {}
	interface ISliderVariants extends Record<(typeof variants)['slider'][number], true> {}
	interface IStepperVariants extends Record<(typeof variants)['stepper'][number], true> {}
	interface ISwitchVariants extends Record<(typeof variants)['switch'][number], true> {}
	interface ITableVariants extends Record<(typeof variants)['table'][number], true> {}
	interface ITabsVariants extends Record<(typeof variants)['tabs'][number], true> {}
	interface ITagsVariants extends Record<(typeof variants)['tags'][number], true> {}
	interface ITextareaVariants extends Record<(typeof variants)['textarea'][number], true> {}
	interface ITreeVariants extends Record<(typeof variants)['tree'][number], true> {}
	interface ISidebarItemVariants extends Record<
		(typeof variants)['sidebar-item'][number],
		true
	> {}

	interface IAlertViews {
		soft: true
		outlined: true
		filled: true
	}

	interface IToastsItemViews {
		soft: true
		outlined: true
		filled: true
	}

	interface IBadgeViews {
		filled: true
		outlined: true
	}

	interface ISkeletonShapes {
		rounded: true
		circle: true
		rect: true
	}

	interface ISkeletonAnimations {
		pulse: true
		wave: true
		none: true
	}

	interface IAvatarShapes {
		circle: true
		rounded: true
		rect: true
	}

	interface ISplitterViews {
		line: true
		ribs: true
		rails: true
	}

	interface ITabsViews {
		line: true
		contained: true
		outline: true
	}

	interface IButtonViews {
		filled: true
		outlined: true
		plain: true
	}

	interface ICheckBoxViews {
		filled: true
		outlined: true
		plain: true
	}

	interface IBackdropViews {
		dim: true
		blur: true
		none: true
	}

	interface IRadioGroupViews {
		dot: true
		ring: true
	}
}
