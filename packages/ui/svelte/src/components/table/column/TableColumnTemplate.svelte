<script lang="ts">
	import { Dynamic, fieldText, roleIcon, toRootProps } from '../../../adapter'
	import { Button } from '../../button'
	import { Icon } from '../../icon'

	import type { TableColumnProps } from './base.component'
	import type { TTableColumnBinding } from './setup.component'

	let { binding, props }: { binding: TTableColumnBinding; props: TableColumnProps } = $props()

	const SORT = roleIcon('arrowUpward')

	// Set node width as a property only when it differs: spreading would write it on every change
	const width = fieldText(() => (binding.state.resizer ? String(binding.state.resizer.value) : undefined))
</script>

<!--
	The column renders the sort button instead of the table passing it through a slot, because its
	accessible name would otherwise be appended to the header name. The field attachment writes
	width after `min` and `max` (Svelte attachments run after attributes) and is not clamped by the
	default 0–100 range. Parts are adjacent: Svelte whitespace would become text in the header.
-->
<Dynamic
	rendered={binding.state.rendered}
	tag={binding.state.tag}
	attributes={toRootProps(
		binding.state,
		[binding.state.attrs, binding.state.aria, binding.state.dataset],
		binding.forwardProps,
		binding.state.widthStyle,
	)}
	attach={binding.attachElement}
>
	<span class="so-table-column__content">
		<span class="so-table-column__text" {...binding.state.textAria}>
			{#if props.children}
				{@render props.children({
					text: binding.state.text ?? '',
					sortable: binding.state.sortable ?? false,
				})}
			{:else}
				{binding.state.text}
			{/if}
		</span>{#if binding.state.sortable}<Button
				embedded="table.sort"
				type="button"
				class="so-table-column__sort"
				disabled={binding.state.disabled}
				{...binding.state.sortAria}
				onActionPress={() => binding.ctrl.toggleSort()}
			>
				<span class="so-table-column__sort-icon" aria-hidden="true">
					<Icon embedded="table.sort-icon" tag={SORT} />
				</span>
			</Button>{/if}
	</span>{#if binding.state.resizerRendered && binding.state.resizer}<span class="so-table-column__resizer">
			<input
				class="so-table-column__input"
				type="range"
				min={binding.state.resizer.min}
				max={binding.state.resizer.max}
				{...binding.state.resizerAria}
				{...width}
			/>
		</span>{/if}
</Dynamic>
