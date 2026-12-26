/** Solid adapter building blocks for components authored outside Soxa UI. */
export {
	createSolidAdapterContext,
	useAdapter,
	useCollectionAdapter,
	joinBindings,
	useElevator,
	Root,
	createRootProps,
	createPartProps,
	clickAction,
	Elevate,
	renderSlot,
	type TSlotContent,
} from './adapter'

/**
 * Layers of ready components: `setup*` wires the model and returns the
 * binding, `render*` is the Soxa markup over a binding. Combine them with own
 * markup or an own setup that returns the same binding shape.
 */
export type { ButtonProps } from './components/button/base.component'
export { setupButton } from './components/button/setup.component'
export { renderButton, type TButtonBinding } from './components/button/Button'
export type { InputProps } from './components/input/base.component'
export { setupInput } from './components/input/setup.component'
export { renderInput, type TInputBinding } from './components/input/Input'
export type { TextareaProps } from './components/textarea/base.component'
export { setupTextarea } from './components/textarea/setup.component'
export { renderTextarea, type TTextareaBinding } from './components/textarea/Textarea'
export type { CheckBoxProps } from './components/check-box/base.component'
export { setupCheckBox } from './components/check-box/setup.component'
export { renderCheckBox, type TCheckBoxBinding } from './components/check-box/CheckBox'
export type { SwitchProps } from './components/switch/base.component'
export { setupSwitch } from './components/switch/setup.component'
export { renderSwitch, type TSwitchBinding } from './components/switch/Switch'
export type { ToggleButtonProps } from './components/toggle-button/base.component'
export { setupToggleButton } from './components/toggle-button/setup.component'
export {
	renderToggleButton,
	type TToggleButtonBinding,
} from './components/toggle-button/ToggleButton'
export type { BadgeProps } from './components/badge/base.component'
export { setupBadge } from './components/badge/setup.component'
export { renderBadge, type TBadgeBinding } from './components/badge/Badge'
export type { IconProps } from './components/icon/base.component'
export { setupIcon } from './components/icon/setup.component'
export { renderIcon, type TIconBinding } from './components/icon/Icon'
export type { AccordionProps } from './components/accordion/base.component'
export { setupAccordion } from './components/accordion/setup.component'
export { renderAccordion, type TAccordionBinding } from './components/accordion/Accordion'
export type { AccordionItemProps } from './components/accordion/item/base.component'
export { setupAccordionItem } from './components/accordion/item/setup.component'
export { renderAccordionItem, type TAccordionItemBinding } from './components/accordion/item/Item'

export type { TabsProps } from './components/tabs/base.component'
export { setupTabs } from './components/tabs/setup.component'
export { renderTabs, type TTabsBinding } from './components/tabs/Tabs'
export type { TabsItemProps } from './components/tabs/item/base.component'
export { setupTabsItem } from './components/tabs/item/setup.component'
export { renderTabsItem, type TTabsItemBinding } from './components/tabs/item/Item'
export type { TabsContentProps } from './components/tabs/content/base.component'
export { setupTabsContent } from './components/tabs/content/setup.component'
export { renderTabsContent, type TTabsContentBinding } from './components/tabs/content/Content'

export type { ListBoxProps } from './components/list-box/base.component'
export { setupListBox } from './components/list-box/setup.component'
export { renderListBox, type TListBoxBinding } from './components/list-box/ListBox'
export type { ListBoxItemProps } from './components/list-box/item/base.component'
export { setupListBoxItem } from './components/list-box/item/setup.component'
export { renderListBoxItem, type TListBoxItemBinding } from './components/list-box/item/Item'
export type { ListBoxGroupProps } from './components/list-box/group/base.component'
export { setupListBoxGroup } from './components/list-box/group/setup.component'
export { renderListBoxGroup, type TListBoxGroupBinding } from './components/list-box/group/Group'
export type { ListBoxSeparatorProps } from './components/list-box/separator/base.component'
export { setupListBoxSeparator } from './components/list-box/separator/setup.component'
export {
	renderListBoxSeparator,
	type TListBoxSeparatorBinding,
} from './components/list-box/separator/Separator'

export type { MenuProps } from './components/menu/base.component'
export { setupMenu } from './components/menu/setup.component'
export { renderMenu, type TMenuBinding } from './components/menu/Menu'
export type { MenuItemProps } from './components/menu/item/base.component'
export { setupMenuItem } from './components/menu/item/setup.component'
export { renderMenuItem, type TMenuItemBinding } from './components/menu/item/Item'
export type { MenuCheckboxItemProps } from './components/menu/checkbox-item/base.component'
export { setupMenuCheckboxItem } from './components/menu/checkbox-item/setup.component'
export {
	renderMenuCheckboxItem,
	type TMenuCheckboxItemBinding,
} from './components/menu/checkbox-item/CheckboxItem'
export type { MenuRadioItemProps } from './components/menu/radio-item/base.component'
export { setupMenuRadioItem } from './components/menu/radio-item/setup.component'
export {
	renderMenuRadioItem,
	type TMenuRadioItemBinding,
} from './components/menu/radio-item/RadioItem'
export type { MenuSubmenuProps } from './components/menu/submenu/base.component'
export { setupMenuSubmenu } from './components/menu/submenu/setup.component'
export { renderMenuSubmenu, type TMenuSubmenuBinding } from './components/menu/submenu/Submenu'
export type { MenuPopoverItemProps } from './components/menu/popover-item/base.component'
export { setupMenuPopoverItem } from './components/menu/popover-item/setup.component'
export {
	renderMenuPopoverItem,
	type TMenuPopoverItemBinding,
} from './components/menu/popover-item/PopoverItem'
export type { MenuGroupProps } from './components/menu/group/base.component'
export { setupMenuGroup } from './components/menu/group/setup.component'
export { renderMenuGroup, type TMenuGroupBinding } from './components/menu/group/Group'
export type { MenuRadioGroupProps } from './components/menu/radio-group/base.component'
export { setupMenuRadioGroup } from './components/menu/radio-group/setup.component'
export {
	renderMenuRadioGroup,
	type TMenuRadioGroupBinding,
} from './components/menu/radio-group/RadioGroup'
export type { MenuSeparatorProps } from './components/menu/separator/base.component'
export { setupMenuSeparator } from './components/menu/separator/setup.component'
export {
	renderMenuSeparator,
	type TMenuSeparatorBinding,
} from './components/menu/separator/Separator'

export type { FrameProps } from './components/frame/base.component'
export { setupFrame } from './components/frame/setup.component'
export { renderFrame, type TFrameBinding } from './components/frame/Frame'
export type { PopoverProps } from './components/popover/base.component'
export { setupPopover } from './components/popover/setup.component'
export { renderPopover, type TPopoverBinding } from './components/popover/Popover'
export type { TooltipProps } from './components/tooltip/base.component'
export { setupTooltip } from './components/tooltip/setup.component'
export { renderTooltip, type TTooltipBinding } from './components/tooltip/Tooltip'
export type { DialogProps } from './components/dialog/base.component'
export { setupDialog } from './components/dialog/setup.component'
export { renderDialog, type TDialogBinding } from './components/dialog/Dialog'
export type { DrawerProps } from './components/drawer/base.component'
export { setupDrawer } from './components/drawer/setup.component'
export { renderDrawer, type TDrawerBinding } from './components/drawer/Drawer'

export type { TagsProps } from './components/tags/base.component'
export { setupTags } from './components/tags/setup.component'
export { renderTags, type TTagsBinding } from './components/tags/Tags'
export type { TagsItemProps } from './components/tags/item/base.component'
export { setupTagsItem } from './components/tags/item/setup.component'
export { renderTagsItem, type TTagsItemBinding } from './components/tags/item/Item'

export type { RadioGroupProps } from './components/radio-group/base.component'
export { setupRadioGroup } from './components/radio-group/setup.component'
export { renderRadioGroup, type TRadioGroupBinding } from './components/radio-group/RadioGroup'
export type { RadioGroupItemProps } from './components/radio-group/item/base.component'
export { setupRadioGroupItem } from './components/radio-group/item/setup.component'
export {
	renderRadioGroupItem,
	type TRadioGroupItemBinding,
} from './components/radio-group/item/Item'

export type { SelectProps } from './components/select/base.component'
export { setupSelect } from './components/select/setup.component'
export { renderSelect, type TSelectBinding } from './components/select/Select'
export type { SelectItemProps } from './components/select/item/base.component'
export { setupSelectItem } from './components/select/item/setup.component'
export { renderSelectItem, type TSelectItemBinding } from './components/select/item/Item'
export type { SelectGroupProps } from './components/select/group/base.component'
export { setupSelectGroup } from './components/select/group/setup.component'
export { renderSelectGroup, type TSelectGroupBinding } from './components/select/group/Group'
export type { SelectSeparatorProps } from './components/select/separator/base.component'
export { setupSelectSeparator } from './components/select/separator/setup.component'
export {
	renderSelectSeparator,
	type TSelectSeparatorBinding,
} from './components/select/separator/Separator'

export type { TableProps } from './components/table/base.component'
export { setupTable } from './components/table/setup.component'
export { renderTable, type TTableBinding } from './components/table/Table'
export type { TableColumnProps } from './components/table/column/base.component'
export { setupTableColumn } from './components/table/column/setup.component'
export { renderTableColumn, type TTableColumnBinding } from './components/table/column/Column'
export type { TableRowProps } from './components/table/row/base.component'
export { setupTableRow } from './components/table/row/setup.component'
export { renderTableRow, type TTableRowBinding } from './components/table/row/Row'

export type { BreadcrumbsProps } from './components/breadcrumbs/base.component'
export { setupBreadcrumbs } from './components/breadcrumbs/setup.component'
export { renderBreadcrumbs, type TBreadcrumbsBinding } from './components/breadcrumbs/Breadcrumbs'
export type { BreadcrumbsItemProps } from './components/breadcrumbs/item/base.component'
export { setupBreadcrumbsItem } from './components/breadcrumbs/item/setup.component'
export {
	renderBreadcrumbsItem,
	type TBreadcrumbsItemBinding,
} from './components/breadcrumbs/item/Item'
export type { CalendarProps } from './components/calendar/base.component'
export { setupCalendar } from './components/calendar/setup.component'
export { renderCalendar, type TCalendarBinding } from './components/calendar/Calendar'
export type { CalendarItemProps } from './components/calendar/item/base.component'
export { setupCalendarItem } from './components/calendar/item/setup.component'
export { renderCalendarItem, type TCalendarItemBinding } from './components/calendar/item/Item'
export type { PaginationProps } from './components/pagination/base.component'
export { setupPagination } from './components/pagination/setup.component'
export { renderPagination, type TPaginationBinding } from './components/pagination/Pagination'
export type { ToggleGroupProps } from './components/toggle-group/base.component'
export { setupToggleGroup } from './components/toggle-group/setup.component'
export { renderToggleGroup, type TToggleGroupBinding } from './components/toggle-group/ToggleGroup'
export type { ToggleGroupItemProps } from './components/toggle-group/item/base.component'
export { setupToggleGroupItem } from './components/toggle-group/item/setup.component'
export {
	renderToggleGroupItem,
	type TToggleGroupItemBinding,
} from './components/toggle-group/item/Item'

export type { StepperProps } from './components/stepper/base.component'
export { setupStepper } from './components/stepper/setup.component'
export { renderStepper, type TStepperBinding } from './components/stepper/Stepper'
export type { StepperItemProps } from './components/stepper/item/base.component'
export { setupStepperItem } from './components/stepper/item/setup.component'
export { renderStepperItem, type TStepperItemBinding } from './components/stepper/item/Item'
export type { StepperContentProps } from './components/stepper/content/base.component'
export { setupStepperContent } from './components/stepper/content/setup.component'
export {
	renderStepperContent,
	type TStepperContentBinding,
} from './components/stepper/content/Content'
export type { ToastsProps } from './components/toasts/base.component'
export { setupToasts } from './components/toasts/setup.component'
export { renderToasts, type TToastsBinding } from './components/toasts/Toasts'
export type { TreeProps } from './components/tree/base.component'
export { setupTree } from './components/tree/setup.component'
export { renderTree, type TTreeBinding } from './components/tree/Tree'

export type { AlertDialogProps } from './components/alert-dialog/base.component'
export { setupAlertDialog } from './components/alert-dialog/setup.component'
export { renderAlertDialog, type TAlertDialogBinding } from './components/alert-dialog/AlertDialog'
export type { DatePickerProps } from './components/date-picker/base.component'
export { setupDatePicker } from './components/date-picker/setup.component'
export { renderDatePicker, type TDatePickerBinding } from './components/date-picker/DatePicker'
export type { GuideProps } from './components/guide/base.component'
export { setupGuide } from './components/guide/setup.component'
export { renderGuide, type TGuideBinding } from './components/guide/Guide'

export type { FieldProps } from './components/field/base.component'
export { setupField } from './components/field/setup.component'
export { renderField, type TFieldBinding } from './components/field/Field'

export type { LabelProps } from './components/label/base.component'
export { setupLabel } from './components/label/setup.component'
export { renderLabel, type TLabelBinding } from './components/label/Label'

export type { DateInputProps } from './components/date-input/base.component'
export { setupDateInput } from './components/date-input/setup.component'
export { renderDateInput, type TDateInputBinding } from './components/date-input/DateInput'

export type { NumberInputProps } from './components/number-input/base.component'
export { setupNumberInput } from './components/number-input/setup.component'
export { renderNumberInput, type TNumberInputBinding } from './components/number-input/NumberInput'

export type { SliderProps } from './components/slider/base.component'
export { setupSlider } from './components/slider/setup.component'
export { renderSlider, type TSliderBinding } from './components/slider/Slider'

export type { RatingProps } from './components/rating/base.component'
export { setupRating } from './components/rating/setup.component'
export { renderRating, type TRatingBinding } from './components/rating/Rating'

export type { FileUploadProps } from './components/file-upload/base.component'
export { setupFileUpload } from './components/file-upload/setup.component'
export { renderFileUpload, type TFileUploadBinding } from './components/file-upload/FileUpload'

export type { ProgressLinearProps } from './components/progress-linear/base.component'
export { setupProgressLinear } from './components/progress-linear/setup.component'
export {
	renderProgressLinear,
	type TProgressLinearBinding,
} from './components/progress-linear/ProgressLinear'

export type { ProgressSpinnerProps } from './components/progress-spinner/base.component'
export { setupProgressSpinner } from './components/progress-spinner/setup.component'
export {
	renderProgressSpinner,
	type TProgressSpinnerBinding,
} from './components/progress-spinner/ProgressSpinner'

export type { SkeletonProps } from './components/skeleton/base.component'
export { setupSkeleton } from './components/skeleton/setup.component'
export { renderSkeleton, type TSkeletonBinding } from './components/skeleton/Skeleton'

export type { SeparatorProps } from './components/separator/base.component'
export { setupSeparator } from './components/separator/setup.component'
export { renderSeparator, type TSeparatorBinding } from './components/separator/Separator'

export type { AlertProps } from './components/alert/base.component'
export { setupAlert } from './components/alert/setup.component'
export { renderAlert, type TAlertBinding } from './components/alert/Alert'

export type { AvatarProps } from './components/avatar/base.component'
export { setupAvatar } from './components/avatar/setup.component'
export { renderAvatar, type TAvatarBinding } from './components/avatar/Avatar'

export type { AvatarGroupProps } from './components/avatar/group/base.component'
export { setupAvatarGroup } from './components/avatar/group/setup.component'
export { renderAvatarGroup, type TAvatarGroupBinding } from './components/avatar/group/AvatarGroup'

export type { CodeBlockProps } from './components/code-block/base.component'
export { setupCodeBlock } from './components/code-block/setup.component'
export { renderCodeBlock, type TCodeBlockBinding } from './components/code-block/CodeBlock'

export type { ScrollerProps } from './components/scroller/base.component'
export { setupScroller } from './components/scroller/setup.component'
export { renderScroller, type TScrollerBinding } from './components/scroller/Scroller'

export type { SidebarProps } from './components/sidebar/base.component'
export { setupSidebar } from './components/sidebar/setup.component'
export { renderSidebar, type TSidebarBinding } from './components/sidebar/Sidebar'

export type { SidebarItemProps } from './components/sidebar/item/base.component'
export { setupSidebarItem } from './components/sidebar/item/setup.component'
export { renderSidebarItem, type TSidebarItemBinding } from './components/sidebar/item/Item'

export type { SplitterProps } from './components/splitter/base.component'
export { setupSplitter } from './components/splitter/setup.component'
export { renderSplitter, type TSplitterBinding } from './components/splitter/Splitter'

export type { SplitterPanelProps } from './components/splitter/panel/base.component'
export { setupSplitterPanel } from './components/splitter/panel/setup.component'
export {
	renderSplitterPanel,
	type TSplitterPanelBinding,
} from './components/splitter/panel/SplitterPanel'

export type { SplitterHandleProps } from './components/splitter/handle/base.component'
export { setupSplitterHandle } from './components/splitter/handle/setup.component'
export {
	renderSplitterHandle,
	type TSplitterHandleBinding,
} from './components/splitter/handle/SplitterHandle'

export type { VirtualProps } from './components/virtual/base.component'
export { setupVirtual } from './components/virtual/setup.component'
export { renderVirtual, type TVirtualBinding } from './components/virtual/Virtual'

export type { PinInputProps } from './components/pin-input/base.component'
export { setupPinInput } from './components/pin-input/setup.component'
export { renderPinInput, type TPinInputBinding } from './components/pin-input/PinInput'

export type { SliderItemProps } from './components/slider/item/base.component'
export { setupSliderItem } from './components/slider/item/setup.component'
export { renderSliderItem, type TSliderItemBinding } from './components/slider/item/Item'
