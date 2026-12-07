<script lang="ts">
	import type { DescriptorSlots, PopoverDescriptor } from '@soxa-ui/setup'
	import { Dynamic, roleIcon, toRootProps } from '../../adapter'
	import { Button } from '../button'
	import { Icon } from '../icon'
	import { ListBox } from '../list-box'
	import { Popover } from '../popover'
	import { CalendarItem } from './item'
	import type { CalendarProps } from './base.component'

	import type { TCalendarBinding } from './setup.component'

	type TTriggerScope = DescriptorSlots<typeof PopoverDescriptor>['trigger']

	let { binding, props }: { binding: TCalendarBinding; props: CalendarProps } = $props()

	// One icon for all arrows: there is no «left» role, the theme mirrors the arrow to the line start
	const ARROW = roleIcon('arrowRight')
</script>

<!--
	Calendar — months in a row of their own, the footer in another: next to the months it
	would widen the row by its width. Nodes stand tight: Svelte would keep a space between
	blocks as text.
-->
<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		binding.state,
		[binding.state.attrs, binding.state.aria, binding.state.dataset],
		binding.forwardProps,
	)}
	attach={binding.attachElement}
>
	<div class="so-calendar__months">
		<!--
			The key is the place of the grid, not the month: when paging, the title button, its
			popover and the live region stay the same node — focus and the announcement are kept.
		-->
		{#each binding.state.grids ?? [] as grid, index (index)}
			{@const picker = binding.state.pickers?.[index]}
			<!-- The text is in a nested `span` with `titleAria`: the live region is the text. -->
			{#snippet title({ triggerAria, triggerDataset }: TTriggerScope)}
				<Button
					embedded="calendar.title"
					type="button"
					class="so-calendar__title"
					size={binding.state.size}
					disabled={binding.state.disabled}
					{...triggerAria}
					{...triggerDataset}
					><span class="so-calendar__title-text" {...grid.titleAria}>{grid.title}</span
					></Button
				>
			{/snippet}
			<!--
				The block of the place is by the presence of the `picker` record, not by the record:
				Popover and ListBox take `ctrl` and `engine` once, and the record is new on every
				change. The root of the popover is a `div`: block markup has no place in an inline
				`span`. Paging is one pair at the first month, right after the title: Tab follows
				the eye.
			-->
			<div class="so-calendar__month">
				{#if picker}<Popover
						embedded="calendar.picker"
						class="so-calendar__heading"
						tag="div"
						contained
						edge="top"
						ctrl={picker.popover}
						aria_labelledBy={picker.labelledBy}
						trigger={title}
						><div class="so-calendar__picker">
							<!--
								The list comes before the header: focus on opening lands on it,
								and the theme puts the header on top. The place gets its list
								with the first opening of the popover — a block by its presence:
								ListBox takes `ctrl` and `engine` once.
							-->
							{#if picker.list}<ListBox
									embedded="calendar.picker-list"
									class="so-calendar__picker-list"
									ctrl={picker.list.ctrl}
									engine={picker.list.engine}
									size={binding.state.size}
									indicator="none"
									aria_labelledBy={picker.labelledBy}
								/>{/if}<div class="so-calendar__picker-header">
								<Button
									embedded="calendar.picker-heading"
									type="button"
									class="so-calendar__picker-heading"
									size={binding.state.size}
									{...picker.headingAria}>{picker.heading}</Button
								><Button
									embedded="calendar.picker-prev"
									type="button"
									class="so-calendar__picker-prev"
									size={binding.state.size}
									disabled={picker.prevDisabled}
									{...picker.prevAria}
									><Icon
										embedded="calendar.picker-prev-icon"
										tag={ARROW}
										size={binding.state.size}
									/></Button
								><Button
									embedded="calendar.picker-next"
									type="button"
									class="so-calendar__picker-next"
									size={binding.state.size}
									disabled={picker.nextDisabled}
									{...picker.nextAria}
									><Icon
										embedded="calendar.picker-next-icon"
										tag={ARROW}
										size={binding.state.size}
									/></Button
								>
							</div>
						</div></Popover
					>{/if}{#if index === 0}<Button
						embedded="calendar.prev"
						type="button"
						class="so-calendar__prev"
						size={binding.state.size}
						disabled={binding.state.prevDisabled}
						{...binding.state.prevAria}
					>
						{#if props['prev-icon']}
							{@render props['prev-icon']()}
						{:else}
							<Icon embedded="calendar.prev-icon" tag={ARROW} size={binding.state.size} />
						{/if}
					</Button><Button
						embedded="calendar.next"
						type="button"
						class="so-calendar__next"
						size={binding.state.size}
						disabled={binding.state.nextDisabled}
						{...binding.state.nextAria}
					>
						{#if props['next-icon']}
							{@render props['next-icon']()}
						{:else}
							<Icon embedded="calendar.next-icon" tag={ARROW} size={binding.state.size} />
						{/if}
					</Button>{/if}<table class="so-calendar__grid" {...grid.gridAria}>
					<thead aria-hidden="true">
						<tr class="so-calendar__weekdays">
							{#each binding.state.weekdays ?? [] as weekday, place (place)}
								<th class="so-calendar__weekday">{weekday.label}</th>
							{/each}
						</tr>
					</thead>
					<tbody>
						<!--
							Weeks are keyed by their place, cells by the date: a new first day of the
							week keeps six days of seven in their row, and a day stays the same node,
							with focus. The day takes `ctrl` at
							assembly — hence `{#key}`. `item` is relayed only when the slot is set:
							an empty snippet would not give way to the number.
						-->
						{#each grid.weeks as week, place (place)}
							<tr class="so-calendar__week">
								{#each week as cell (cell.date)}
									{#if cell.item}
										{@const item = cell.item}
										{#snippet day(scope: { text: string })}
											{@render props.item?.({ ...scope, item })}
										{/snippet}
										{#key item}
											<CalendarItem
												ctrl={item}
												children={props.item ? day : undefined}
											/>
										{/key}
									{:else}
										<td class="so-calendar__filler" {...cell.aria}></td>
									{/if}
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/each}
	</div>{#if props.footer}<div class="so-calendar__footer">{@render props.footer()}</div>{/if}
</Dynamic>
