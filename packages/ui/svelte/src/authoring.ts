/** Svelte adapter building blocks for components authored outside Soxa UI. */
export {
	createSvelteAdapterContext,
	useAdapter,
	useCollectionAdapter,
	joinBindings,
	useElevator,
	type TRootReceiver,
	Dynamic,
	toRootProps,
	toStyleText,
	clickAction,
} from './adapter'

/**
 * Setups of ready components: wire the model and return the binding for own
 * markup. Call them in the component script, as the ready components do.
 * Presentation components accept `binding` and `props`; they render the same
 * markup without creating another model or adapter.
 */
export type { ButtonProps } from './components/button/base.component'
export { setupButton, type TButtonBinding } from './components/button/setup.component'
export type { InputProps } from './components/input/base.component'
export { setupInput, type TInputBinding } from './components/input/setup.component'
export type { TextareaProps } from './components/textarea/base.component'
export { setupTextarea, type TTextareaBinding } from './components/textarea/setup.component'
export type { CheckBoxProps } from './components/check-box/base.component'
export { setupCheckBox, type TCheckBoxBinding } from './components/check-box/setup.component'
export type { SwitchProps } from './components/switch/base.component'
export { setupSwitch, type TSwitchBinding } from './components/switch/setup.component'
export type { ToggleButtonProps } from './components/toggle-button/base.component'
export {
	setupToggleButton,
	type TToggleButtonBinding,
} from './components/toggle-button/setup.component'
export type { BadgeProps } from './components/badge/base.component'
export { setupBadge, type TBadgeBinding } from './components/badge/setup.component'
export type { IconProps } from './components/icon/base.component'
export { setupIcon, type TIconBinding } from './components/icon/setup.component'
export type { AccordionProps } from './components/accordion/base.component'
export { setupAccordion, type TAccordionBinding } from './components/accordion/setup.component'
export type { AccordionItemProps } from './components/accordion/item/base.component'
export {
	setupAccordionItem,
	type TAccordionItemBinding,
} from './components/accordion/item/setup.component'

export { default as ButtonTemplate } from './components/button/ButtonTemplate.svelte'
export { default as InputTemplate } from './components/input/InputTemplate.svelte'
export { default as TextareaTemplate } from './components/textarea/TextareaTemplate.svelte'
export { default as CheckBoxTemplate } from './components/check-box/CheckBoxTemplate.svelte'
export { default as SwitchTemplate } from './components/switch/SwitchTemplate.svelte'
export { default as ToggleButtonTemplate } from './components/toggle-button/ToggleButtonTemplate.svelte'
export { default as BadgeTemplate } from './components/badge/BadgeTemplate.svelte'
export { default as IconTemplate } from './components/icon/IconTemplate.svelte'

export { default as AccordionTemplate } from './components/accordion/AccordionTemplate.svelte'

export { default as AccordionItemTemplate } from './components/accordion/item/AccordionItemTemplate.svelte'

export type { TabsProps } from './components/tabs/base.component'
export { setupTabs, type TTabsBinding } from './components/tabs/setup.component'
export { default as TabsTemplate } from './components/tabs/TabsTemplate.svelte'

export type { TabsItemProps } from './components/tabs/item/base.component'
export { setupTabsItem, type TTabsItemBinding } from './components/tabs/item/setup.component'
export { default as TabsItemTemplate } from './components/tabs/item/TabsItemTemplate.svelte'

export type { TabsContentProps } from './components/tabs/content/base.component'
export {
	setupTabsContent,
	type TTabsContentBinding,
} from './components/tabs/content/setup.component'
export { default as TabsContentTemplate } from './components/tabs/content/TabsContentTemplate.svelte'

export type { ListBoxProps } from './components/list-box/base.component'
export { setupListBox, type TListBoxBinding } from './components/list-box/setup.component'
export { default as ListBoxTemplate } from './components/list-box/ListBoxTemplate.svelte'

export type { ListBoxItemProps } from './components/list-box/item/base.component'
export {
	setupListBoxItem,
	type TListBoxItemBinding,
} from './components/list-box/item/setup.component'
export { default as ListBoxItemTemplate } from './components/list-box/item/ListBoxItemTemplate.svelte'

export type { ListBoxGroupProps } from './components/list-box/group/base.component'
export {
	setupListBoxGroup,
	type TListBoxGroupBinding,
} from './components/list-box/group/setup.component'
export { default as ListBoxGroupTemplate } from './components/list-box/group/ListBoxGroupTemplate.svelte'

export type { ListBoxSeparatorProps } from './components/list-box/separator/base.component'
export {
	setupListBoxSeparator,
	type TListBoxSeparatorBinding,
} from './components/list-box/separator/setup.component'
export { default as ListBoxSeparatorTemplate } from './components/list-box/separator/ListBoxSeparatorTemplate.svelte'

export type { MenuProps } from './components/menu/base.component'
export { setupMenu, type TMenuBinding } from './components/menu/setup.component'
export { default as MenuTemplate } from './components/menu/MenuTemplate.svelte'

export type { MenuItemProps } from './components/menu/item/base.component'
export { setupMenuItem, type TMenuItemBinding } from './components/menu/item/setup.component'
export { default as MenuItemTemplate } from './components/menu/item/MenuItemTemplate.svelte'

export type { MenuCheckboxItemProps } from './components/menu/checkbox-item/base.component'
export {
	setupMenuCheckboxItem,
	type TMenuCheckboxItemBinding,
} from './components/menu/checkbox-item/setup.component'
export { default as MenuCheckboxItemTemplate } from './components/menu/checkbox-item/MenuCheckboxItemTemplate.svelte'

export type { MenuRadioItemProps } from './components/menu/radio-item/base.component'
export {
	setupMenuRadioItem,
	type TMenuRadioItemBinding,
} from './components/menu/radio-item/setup.component'
export { default as MenuRadioItemTemplate } from './components/menu/radio-item/MenuRadioItemTemplate.svelte'

export type { MenuSubmenuProps } from './components/menu/submenu/base.component'
export {
	setupMenuSubmenu,
	type TMenuSubmenuBinding,
} from './components/menu/submenu/setup.component'
export { default as MenuSubmenuTemplate } from './components/menu/submenu/MenuSubmenuTemplate.svelte'

export type { MenuPopoverItemProps } from './components/menu/popover-item/base.component'
export {
	setupMenuPopoverItem,
	type TMenuPopoverItemBinding,
} from './components/menu/popover-item/setup.component'
export { default as MenuPopoverItemTemplate } from './components/menu/popover-item/MenuPopoverItemTemplate.svelte'

export type { MenuGroupProps } from './components/menu/group/base.component'
export { setupMenuGroup, type TMenuGroupBinding } from './components/menu/group/setup.component'
export { default as MenuGroupTemplate } from './components/menu/group/MenuGroupTemplate.svelte'

export type { MenuRadioGroupProps } from './components/menu/radio-group/base.component'
export {
	setupMenuRadioGroup,
	type TMenuRadioGroupBinding,
} from './components/menu/radio-group/setup.component'
export { default as MenuRadioGroupTemplate } from './components/menu/radio-group/MenuRadioGroupTemplate.svelte'

export type { MenuSeparatorProps } from './components/menu/separator/base.component'
export {
	setupMenuSeparator,
	type TMenuSeparatorBinding,
} from './components/menu/separator/setup.component'
export { default as MenuSeparatorTemplate } from './components/menu/separator/MenuSeparatorTemplate.svelte'

export type { TagsProps } from './components/tags/base.component'
export { setupTags, type TTagsBinding } from './components/tags/setup.component'
export { default as TagsTemplate } from './components/tags/TagsTemplate.svelte'

export type { TagsItemProps } from './components/tags/item/base.component'
export { setupTagsItem, type TTagsItemBinding } from './components/tags/item/setup.component'
export { default as TagsItemTemplate } from './components/tags/item/TagsItemTemplate.svelte'

export type { RadioGroupProps } from './components/radio-group/base.component'
export { setupRadioGroup, type TRadioGroupBinding } from './components/radio-group/setup.component'
export { default as RadioGroupTemplate } from './components/radio-group/RadioGroupTemplate.svelte'

export type { RadioGroupItemProps } from './components/radio-group/item/base.component'
export {
	setupRadioGroupItem,
	type TRadioGroupItemBinding,
} from './components/radio-group/item/setup.component'
export { default as RadioGroupItemTemplate } from './components/radio-group/item/RadioGroupItemTemplate.svelte'

export type { SelectProps } from './components/select/base.component'
export { setupSelect, type TSelectBinding } from './components/select/setup.component'
export { default as SelectTemplate } from './components/select/SelectTemplate.svelte'

export type { SelectItemProps } from './components/select/item/base.component'
export { setupSelectItem, type TSelectItemBinding } from './components/select/item/setup.component'
export { default as SelectItemTemplate } from './components/select/item/SelectItemTemplate.svelte'

export type { SelectGroupProps } from './components/select/group/base.component'
export {
	setupSelectGroup,
	type TSelectGroupBinding,
} from './components/select/group/setup.component'
export { default as SelectGroupTemplate } from './components/select/group/SelectGroupTemplate.svelte'

export type { SelectSeparatorProps } from './components/select/separator/base.component'
export {
	setupSelectSeparator,
	type TSelectSeparatorBinding,
} from './components/select/separator/setup.component'
export { default as SelectSeparatorTemplate } from './components/select/separator/SelectSeparatorTemplate.svelte'

export type { TableProps } from './components/table/base.component'
export { setupTable, type TTableBinding } from './components/table/setup.component'
export { default as TableTemplate } from './components/table/TableTemplate.svelte'

export type { TableColumnProps } from './components/table/column/base.component'
export {
	setupTableColumn,
	type TTableColumnBinding,
} from './components/table/column/setup.component'
export { default as TableColumnTemplate } from './components/table/column/TableColumnTemplate.svelte'

export type { TableRowProps } from './components/table/row/base.component'
export { setupTableRow, type TTableRowBinding } from './components/table/row/setup.component'
export { default as TableRowTemplate } from './components/table/row/TableRowTemplate.svelte'

export type { FrameProps } from './components/frame/base.component'
export { setupFrame, type TFrameBinding } from './components/frame/setup.component'
export { default as FrameTemplate } from './components/frame/FrameTemplate.svelte'

export type { PopoverProps } from './components/popover/base.component'
export { setupPopover, type TPopoverBinding } from './components/popover/setup.component'
export { default as PopoverTemplate } from './components/popover/PopoverTemplate.svelte'

export type { TooltipProps } from './components/tooltip/base.component'
export { setupTooltip, type TTooltipBinding } from './components/tooltip/setup.component'
export { default as TooltipTemplate } from './components/tooltip/TooltipTemplate.svelte'

export type { DialogProps } from './components/dialog/base.component'
export { setupDialog, type TDialogBinding } from './components/dialog/setup.component'
export { default as DialogTemplate } from './components/dialog/DialogTemplate.svelte'

export type { DrawerProps } from './components/drawer/base.component'
export { setupDrawer, type TDrawerBinding } from './components/drawer/setup.component'
export { default as DrawerTemplate } from './components/drawer/DrawerTemplate.svelte'

export type { BreadcrumbsProps } from './components/breadcrumbs/base.component'
export {
	setupBreadcrumbs,
	type TBreadcrumbsBinding,
} from './components/breadcrumbs/setup.component'
export { default as BreadcrumbsTemplate } from './components/breadcrumbs/BreadcrumbsTemplate.svelte'
export type { BreadcrumbsItemProps } from './components/breadcrumbs/item/base.component'
export {
	setupBreadcrumbsItem,
	type TBreadcrumbsItemBinding,
} from './components/breadcrumbs/item/setup.component'
export { default as BreadcrumbsItemTemplate } from './components/breadcrumbs/item/BreadcrumbsItemTemplate.svelte'
export type { CalendarProps } from './components/calendar/base.component'
export { setupCalendar, type TCalendarBinding } from './components/calendar/setup.component'
export { default as CalendarTemplate } from './components/calendar/CalendarTemplate.svelte'
export type { CalendarItemProps } from './components/calendar/item/base.component'
export {
	setupCalendarItem,
	type TCalendarItemBinding,
} from './components/calendar/item/setup.component'
export { default as CalendarItemTemplate } from './components/calendar/item/CalendarItemTemplate.svelte'
export type { PaginationProps } from './components/pagination/base.component'
export { setupPagination, type TPaginationBinding } from './components/pagination/setup.component'
export { default as PaginationTemplate } from './components/pagination/PaginationTemplate.svelte'
export type { ToggleGroupProps } from './components/toggle-group/base.component'
export {
	setupToggleGroup,
	type TToggleGroupBinding,
} from './components/toggle-group/setup.component'
export { default as ToggleGroupTemplate } from './components/toggle-group/ToggleGroupTemplate.svelte'
export type { ToggleGroupItemProps } from './components/toggle-group/item/base.component'
export {
	setupToggleGroupItem,
	type TToggleGroupItemBinding,
} from './components/toggle-group/item/setup.component'
export { default as ToggleGroupItemTemplate } from './components/toggle-group/item/ToggleGroupItemTemplate.svelte'

export type { StepperProps } from './components/stepper/base.component'
export { setupStepper, type TStepperBinding } from './components/stepper/setup.component'
export { default as StepperTemplate } from './components/stepper/StepperTemplate.svelte'
export type { StepperItemProps } from './components/stepper/item/base.component'
export {
	setupStepperItem,
	type TStepperItemBinding,
} from './components/stepper/item/setup.component'
export { default as StepperItemTemplate } from './components/stepper/item/StepperItemTemplate.svelte'
export type { StepperContentProps } from './components/stepper/content/base.component'
export {
	setupStepperContent,
	type TStepperContentBinding,
} from './components/stepper/content/setup.component'
export { default as StepperContentTemplate } from './components/stepper/content/StepperContentTemplate.svelte'
export type { ToastsProps } from './components/toasts/base.component'
export { setupToasts, type TToastsBinding } from './components/toasts/setup.component'
export { default as ToastsTemplate } from './components/toasts/ToastsTemplate.svelte'
export type { TreeProps } from './components/tree/base.component'
export { setupTree, type TTreeBinding } from './components/tree/setup.component'
export { default as TreeTemplate } from './components/tree/TreeTemplate.svelte'

export type { AlertDialogProps } from './components/alert-dialog/base.component'
export {
	setupAlertDialog,
	type TAlertDialogBinding,
} from './components/alert-dialog/setup.component'
export { default as AlertDialogTemplate } from './components/alert-dialog/AlertDialogTemplate.svelte'
export type { DatePickerProps } from './components/date-picker/base.component'
export { setupDatePicker, type TDatePickerBinding } from './components/date-picker/setup.component'
export { default as DatePickerTemplate } from './components/date-picker/DatePickerTemplate.svelte'
export type { GuideProps } from './components/guide/base.component'
export { setupGuide, type TGuideBinding } from './components/guide/setup.component'
export { default as GuideTemplate } from './components/guide/GuideTemplate.svelte'

export type { FieldProps } from './components/field/base.component'
export { setupField, type TFieldBinding } from './components/field/setup.component'
export { default as FieldTemplate } from './components/field/FieldTemplate.svelte'

export type { LabelProps } from './components/label/base.component'
export { setupLabel, type TLabelBinding } from './components/label/setup.component'
export { default as LabelTemplate } from './components/label/LabelTemplate.svelte'

export type { DateInputProps } from './components/date-input/base.component'
export { setupDateInput, type TDateInputBinding } from './components/date-input/setup.component'
export { default as DateInputTemplate } from './components/date-input/DateInputTemplate.svelte'

export type { NumberInputProps } from './components/number-input/base.component'
export {
	setupNumberInput,
	type TNumberInputBinding,
} from './components/number-input/setup.component'
export { default as NumberInputTemplate } from './components/number-input/NumberInputTemplate.svelte'

export type { SliderProps } from './components/slider/base.component'
export { setupSlider, type TSliderBinding } from './components/slider/setup.component'
export { default as SliderTemplate } from './components/slider/SliderTemplate.svelte'

export type { RatingProps } from './components/rating/base.component'
export { setupRating, type TRatingBinding } from './components/rating/setup.component'
export { default as RatingTemplate } from './components/rating/RatingTemplate.svelte'

export type { FileUploadProps } from './components/file-upload/base.component'
export { setupFileUpload, type TFileUploadBinding } from './components/file-upload/setup.component'
export { default as FileUploadTemplate } from './components/file-upload/FileUploadTemplate.svelte'

export type { ProgressLinearProps } from './components/progress-linear/base.component'
export {
	setupProgressLinear,
	type TProgressLinearBinding,
} from './components/progress-linear/setup.component'
export { default as ProgressLinearTemplate } from './components/progress-linear/ProgressLinearTemplate.svelte'

export type { ProgressSpinnerProps } from './components/progress-spinner/base.component'
export {
	setupProgressSpinner,
	type TProgressSpinnerBinding,
} from './components/progress-spinner/setup.component'
export { default as ProgressSpinnerTemplate } from './components/progress-spinner/ProgressSpinnerTemplate.svelte'

export type { SkeletonProps } from './components/skeleton/base.component'
export { setupSkeleton, type TSkeletonBinding } from './components/skeleton/setup.component'
export { default as SkeletonTemplate } from './components/skeleton/SkeletonTemplate.svelte'

export type { SeparatorProps } from './components/separator/base.component'
export { setupSeparator, type TSeparatorBinding } from './components/separator/setup.component'
export { default as SeparatorTemplate } from './components/separator/SeparatorTemplate.svelte'

export type { AlertProps } from './components/alert/base.component'
export { setupAlert, type TAlertBinding } from './components/alert/setup.component'
export { default as AlertTemplate } from './components/alert/AlertTemplate.svelte'

export type { AvatarProps } from './components/avatar/base.component'
export { setupAvatar, type TAvatarBinding } from './components/avatar/setup.component'
export { default as AvatarTemplate } from './components/avatar/AvatarTemplate.svelte'

export type { AvatarGroupProps } from './components/avatar/group/base.component'
export {
	setupAvatarGroup,
	type TAvatarGroupBinding,
} from './components/avatar/group/setup.component'
export { default as AvatarGroupTemplate } from './components/avatar/group/AvatarGroupTemplate.svelte'

export type { CodeBlockProps } from './components/code-block/base.component'
export { setupCodeBlock, type TCodeBlockBinding } from './components/code-block/setup.component'
export { default as CodeBlockTemplate } from './components/code-block/CodeBlockTemplate.svelte'

export type { ScrollerProps } from './components/scroller/base.component'
export { setupScroller, type TScrollerBinding } from './components/scroller/setup.component'
export { default as ScrollerTemplate } from './components/scroller/ScrollerTemplate.svelte'

export type { SidebarProps } from './components/sidebar/base.component'
export { setupSidebar, type TSidebarBinding } from './components/sidebar/setup.component'
export { default as SidebarTemplate } from './components/sidebar/SidebarTemplate.svelte'

export type { SidebarItemProps } from './components/sidebar/item/base.component'
export {
	setupSidebarItem,
	type TSidebarItemBinding,
} from './components/sidebar/item/setup.component'
export { default as SidebarItemTemplate } from './components/sidebar/item/SidebarItemTemplate.svelte'

export type { SplitterProps } from './components/splitter/base.component'
export { setupSplitter, type TSplitterBinding } from './components/splitter/setup.component'
export { default as SplitterTemplate } from './components/splitter/SplitterTemplate.svelte'

export type { SplitterPanelProps } from './components/splitter/panel/base.component'
export {
	setupSplitterPanel,
	type TSplitterPanelBinding,
} from './components/splitter/panel/setup.component'
export { default as SplitterPanelTemplate } from './components/splitter/panel/SplitterPanelTemplate.svelte'

export type { SplitterHandleProps } from './components/splitter/handle/base.component'
export {
	setupSplitterHandle,
	type TSplitterHandleBinding,
} from './components/splitter/handle/setup.component'
export { default as SplitterHandleTemplate } from './components/splitter/handle/SplitterHandleTemplate.svelte'

export type { VirtualProps } from './components/virtual/base.component'
export { setupVirtual, type TVirtualBinding } from './components/virtual/setup.component'
export { default as VirtualTemplate } from './components/virtual/VirtualTemplate.svelte'

export type { PinInputProps } from './components/pin-input/base.component'
export { setupPinInput, type TPinInputBinding } from './components/pin-input/setup.component'
export { default as PinInputTemplate } from './components/pin-input/PinInputTemplate.svelte'

export type { SliderItemProps } from './components/slider/item/base.component'
export { setupSliderItem, type TSliderItemBinding } from './components/slider/item/setup.component'
export { default as SliderItemTemplate } from './components/slider/item/SliderItemTemplate.svelte'
