<script lang="ts">
	import { clickAction, Dynamic, roleIcon, toRootProps } from '../../adapter'
	import { Button } from '../button'
	import { Calendar } from '../calendar'
	import { DateInput } from '../date-input'
	import { Frame } from '../frame'
	import { Icon } from '../icon'
	import type { DatePickerProps } from './base.component'

	import type { TDatePickerBinding } from './setup.component'

	let { binding, props }: { binding: TDatePickerBinding; props: DatePickerProps } = $props()

	const CLOSE = roleIcon('close')
	const CALENDAR = roleIcon('calendar')

	const clear = clickAction((event) => {
		event.stopPropagation()
		binding.ctrl.clear()
	})

	/** Closing itself drops the draft of the choice. */
	const cancel = clickAction(() => {
		binding.ctrl.open = false
	})

	const confirm = clickAction(() => binding.ctrl.confirm())
</script>

<!-- Range actions follow the end field and apply to both fields. -->
<!-- The clear slot receives the DatePicker command for the whole field or range. -->
{#snippet clearButton()}
	{#if props.clear}
		{@render props.clear({ clear: binding.ctrl.clear })}
	{:else if binding.state.clearable}
		<Button
			embedded="date-picker.clear"
			type="button"
			class="so-date-picker__clear"
			size={binding.state.size}
			disabled={binding.state.disabled}
			{...binding.state.clearAria}
			{@attach clear}
		>
			<Icon embedded="date-picker.clear-icon" tag={CLOSE} size={binding.state.size} />
		</Button>
	{/if}
{/snippet}
{#snippet trigger()}
	<Button
		embedded="date-picker.trigger"
		type="button"
		class="so-date-picker__trigger"
		size={binding.state.size}
		disabled={!binding.state.openable}
		{...binding.state.triggerAria}
		{...binding.state.triggerDataset}
	>
		{#if props['trigger-icon']}
			{@render props['trigger-icon']()}
		{:else}
			<Icon embedded="date-picker.trigger-icon" tag={CALENDAR} />
		{/if}
	</Button>
{/snippet}
<!-- Supply the footer slot only when confirmation is enabled. -->
{#snippet footer()}
	<Button
		embedded="date-picker.cancel"
		type="button"
		class="so-date-picker__cancel"
		size={binding.state.size}
		text={binding.state.names_cancel}
		{@attach cancel}
	/><Button
		embedded="date-picker.confirm"
		type="button"
		class="so-date-picker__confirm"
		size={binding.state.size}
		disabled={binding.state.confirmDisabled}
		text={binding.state.names_confirm}
		{@attach confirm}
	/>
{/snippet}
<Dynamic
	rendered={binding.state.rendered}
	tag="div"
	attributes={{
		id: binding.state.id,
		...toRootProps(
			binding.state,
			[binding.state.attrs, binding.state.rootAria, binding.state.dataset],
			binding.forwardProps,
		),
	}}
	attach={binding.attachElement}
>
	<!-- The name goes to the field: it is the group of the parts, so the name reaches them too. -->
	{#if binding.state.mode === 'single'}<DateInput
			embedded="date-picker.field"
			class="so-date-picker__field"
			ctrl={binding.ctrl.field}
			aria_label={props.aria_label}
			aria_labelledBy={props.aria_labelledBy}
			aria_describedBy={props.aria_describedBy}
			{...binding.state.aria}
			clear={props.clear || binding.state.clearable ? clearButton : undefined}
			trailing={trigger}
		/>{:else}<DateInput
			embedded="date-picker.start"
			class="so-date-picker__start"
			ctrl={binding.ctrl.start}
			aria_label={binding.state.names_start}
		/><span class="so-date-picker__dash" aria-hidden="true">–</span><DateInput
			embedded="date-picker.end"
			class="so-date-picker__end"
			ctrl={binding.ctrl.end}
			aria_label={binding.state.names_end}
		/>{@render clearButton()}{@render trigger()}{/if}<Frame
		onBundleCreate={binding.state.ids_bindPanel}
		embedded="date-picker.frame"
		class="so-date-picker__panel"
		tabindex={-1}
		visible={binding.state.visible && binding.state.open}
		strategy="fixed"
		anchor_anchor={binding.rootElement}
		anchor_offset={4}
		{...binding.state.panelAria}
		{...binding.state.panelDataset}
		{...binding.state.dismiss_ownerAttribute}
	>
		{#if binding.state.handleRendered}<div
				class="so-date-picker__handle"
				aria-hidden="true"
			></div>{/if}<div class="so-date-picker__content">
			<!-- The calendar from the panel's first opening on (`contentRendered`) -->
			{#if binding.state.contentRendered}
				<Calendar
					embedded="date-picker.calendar"
					class="so-date-picker__calendar"
					ctrl={binding.ctrl.calendar}
					engine={binding.ctrl.engine}
					item={props.item}
					footer={binding.state.confirmable ? footer : undefined}
				/>
			{/if}
		</div>
	</Frame>
</Dynamic>
