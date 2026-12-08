import type { views } from '@soxa-ui/theme-oren/views'
/**
 * The values of the look of the oren theme — exactly those it has CSS for.
 *
 * The library declares no `variant`, `view`, `shape` or `animation` values of
 * its own: its registries are empty, and the theme augments them here (root
 * `AGENTS.md`, «Оформление: значения объявляет тема»). Once this file is in
 * the program, the props of the components take these names, and the compiler
 * rejects a typo.
 *
 * It comes into the program by either of two ways: with the stylesheet
 * imported from a module of TS — `import '@soxa-ui/theme-oren'` — or with the
 * behavior, `@soxa-ui/theme-oren/setup`, whose declarations reference this
 * file. The second works in any build: Angular CLI takes the stylesheet from
 * `styles` in `angular.json` and Nuxt from `css` in `nuxt.config.ts`, and
 * there no module of TS imports it.
 *
 * A value that is the look of the block without a modifier (`normal`, `filled`
 * of Button, `outlined` of CheckBox, `line`, `dot`, `rounded`, `pulse`) may
 * have no rule of its own in the CSS, but it is declared all the same: it can
 * be set explicitly, and `normal` of ProgressLinear, ProgressSpinner and Rating
 * is not the base but the neutral.
 */
import type { variants } from '@soxa-ui/theme-oren/variants'

export {}

declare module '@soxa-ui/core' {
	interface IAccordionViews extends Record<(typeof views)['accordion'][number], true> {}
	interface IListBoxViews extends Record<(typeof views)['list-box'][number], true> {}
	interface ITagsViews extends Record<(typeof views)['tags'][number], true> {}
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
	interface IPinInputVariants extends Record<(typeof variants)['pin-input'][number], true> {}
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
	/** The shape of an avatar. Without a shape: `circle`. */
	interface IAvatarShapes {
		circle: true
		rounded: true
		rect: true
	}

	/** Inline message surfaces. Without a view: a soft fill. */
	interface IAlertViews extends Record<(typeof views)['alert'][number], true> {}

	/** Shared surface treatments for Toasts and individual toast items. */
	interface IToastsItemViews extends Record<(typeof views)['toasts'][number], true> {}

	interface IBadgeViews extends Record<(typeof views)['badge'][number], true> {}

	/**
	 * The color by meaning. Without a variant — the neutral; `accent` for
	 * ProgressLinear and ProgressSpinner, which inside a button take the color
	 * of its text; `caution` for the stars of Rating. A button does not
	 * override a variant set on its indicator, and on the button's fill of the
	 * same family the indicator nearly disappears.
	 */

	/** Button views, also used by ToggleButton, ToggleGroup and ItemRow. */
	interface IButtonViews extends Record<(typeof views)['button'][number], true> {}

	/** Modal backdrop. The default is the same tint as dim. */
	interface IBackdropViews extends Record<(typeof views)['backdrop'][number], true> {}

	/** The view of tabs. Without a view — `line`. */
	interface ITabsViews extends Record<(typeof views)['tabs'][number], true> {}

	/**
	 * The view of a checkbox. Without a view — `outlined`: a box in a border,
	 * the check in the color of the variant. `filled` differs from it only in a
	 * checked box: it is filled with the saturated color of the variant, with a
	 * white check on it; an unchecked one looks as in `outlined`. `plain` — no
	 * border and no background, for dense lists.
	 */
	interface ICheckBoxViews extends Record<(typeof views)['check-box'][number], true> {}

	/**
	 * The view of a radio — what marks the choice. Without a view — `dot`: a
	 * dot inside a thin ring, like the check inside the box of a checkbox.
	 * `ring` — the ring thickens.
	 */
	interface IRadioGroupViews extends Record<(typeof views)['radio-group'][number], true> {}

	/** The grip on a Splitter divider. Without a view: a single mark on the divider. */
	interface ISplitterViews extends Record<(typeof views)['splitter'][number], true> {}

	/** The shape of a skeleton. Without a shape — `rounded`. */
	interface ISkeletonShapes {
		rect: true
		rounded: true
		circle: true
	}

	/** The animation of a skeleton. Without an animation — `pulse`. */
	interface ISkeletonAnimations {
		pulse: true
		wave: true
		none: true
	}
}
