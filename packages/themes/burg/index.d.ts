import type theme from '@soxa-ui/theme-burg/setup'

export {}

declare module '@soxa-ui/core' {
	interface IAccordionVariants extends Record<
		(typeof theme.variants)['accordion'][number],
		true
	> {}
	interface IAlertVariants extends Record<(typeof theme.variants)['alert'][number], true> {}
	interface IAvatarVariants extends Record<(typeof theme.variants)['avatar'][number], true> {}
	interface IBadgeVariants extends Record<(typeof theme.variants)['badge'][number], true> {}
	interface IBreadcrumbsVariants extends Record<
		(typeof theme.variants)['breadcrumbs'][number],
		true
	> {}
	interface IButtonVariants extends Record<(typeof theme.variants)['button'][number], true> {}
	interface ICalendarVariants extends Record<(typeof theme.variants)['calendar'][number], true> {}
	interface ICheckBoxVariants extends Record<
		(typeof theme.variants)['check-box'][number],
		true
	> {}
	interface ICodeBlockVariants extends Record<
		(typeof theme.variants)['code-block'][number],
		true
	> {}
	interface IDateInputVariants extends Record<
		(typeof theme.variants)['date-input'][number],
		true
	> {}
	interface IDatePickerVariants extends Record<
		(typeof theme.variants)['date-picker'][number],
		true
	> {}
	interface IFieldVariants extends Record<(typeof theme.variants)['field'][number], true> {}
	interface IFileUploadVariants extends Record<
		(typeof theme.variants)['file-upload'][number],
		true
	> {}
	interface IInputVariants extends Record<(typeof theme.variants)['input'][number], true> {}
	interface ILabelVariants extends Record<(typeof theme.variants)['label'][number], true> {}
	interface IListBoxVariants extends Record<(typeof theme.variants)['list-box'][number], true> {}
	interface IMenuVariants extends Record<(typeof theme.variants)['menu'][number], true> {}
	interface INumberInputVariants extends Record<
		(typeof theme.variants)['number-input'][number],
		true
	> {}
	interface IPaginationVariants extends Record<
		(typeof theme.variants)['pagination'][number],
		true
	> {}
	interface IProgressLinearVariants extends Record<
		(typeof theme.variants)['progress-linear'][number],
		true
	> {}
	interface IProgressSpinnerVariants extends Record<
		(typeof theme.variants)['progress-spinner'][number],
		true
	> {}
	interface IRadioGroupVariants extends Record<
		(typeof theme.variants)['radio-group'][number],
		true
	> {}
	interface IRatingVariants extends Record<(typeof theme.variants)['rating'][number], true> {}
	interface IScrollerVariants extends Record<(typeof theme.variants)['scroller'][number], true> {}
	interface ISelectVariants extends Record<(typeof theme.variants)['select'][number], true> {}
	interface ISkeletonVariants extends Record<(typeof theme.variants)['skeleton'][number], true> {}
	interface ISliderVariants extends Record<(typeof theme.variants)['slider'][number], true> {}
	interface IStepperVariants extends Record<(typeof theme.variants)['stepper'][number], true> {}
	interface ISwitchVariants extends Record<(typeof theme.variants)['switch'][number], true> {}
	interface ITableVariants extends Record<(typeof theme.variants)['table'][number], true> {}
	interface ITabsVariants extends Record<(typeof theme.variants)['tabs'][number], true> {}
	interface ITagsVariants extends Record<(typeof theme.variants)['tags'][number], true> {}
	interface ITextareaVariants extends Record<(typeof theme.variants)['textarea'][number], true> {}
	interface ITreeVariants extends Record<(typeof theme.variants)['tree'][number], true> {}
	interface ISidebarItemVariants extends Record<
		(typeof theme.variants)['sidebar-item'][number],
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
