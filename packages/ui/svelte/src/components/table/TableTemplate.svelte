<script lang="ts">
	import { Dynamic, toStyleText, toWrappedRootProps } from '../../adapter'
	import { CheckBox } from '../check-box'
	import { TableColumn } from './column'
	import { TableRow } from './row'

	import type { TableProps } from './base.component'
	import type { TTableBinding } from './setup.component'

	let { binding, props }: { binding: TTableBinding; props: TableProps } = $props()

	const VIEWPORT = 'so-table__viewport'
</script>

<!--
	The `so-table__viewport` container wraps the `table` root rather than being the root itself,
	allowing horizontal scrolling. The head and body are adjacent: Svelte whitespace would become
	text in the table.
-->
{#if binding.state.rendered}
	{@const layout = toWrappedRootProps(
		binding.state,
		[binding.state.attrs, binding.state.aria, binding.state.dataset],
		binding.forwardProps,
		VIEWPORT,
	)}
	<Dynamic rendered tag="div" attributes={{ ...binding.state.scrollAttrs, ...layout.wrapper }} attach={binding.consumerRef}>
		<Dynamic rendered tag={binding.state.tag} attributes={layout.root} attach={binding.bindRef}>
			<thead class="so-table__head">
				<tr class="so-table__head-row" {...binding.state.headRowAria}>
					{#if binding.state.mode === 'multiple'}
						<th class="so-table__select" {...binding.state.cellAria}>
							<CheckBox
								embedded="table.select-all"
								ctrl={binding.facade.selectAll}
								aria_label={binding.state.names_selectAll}
							/>
						</th>
					{:else if binding.state.mode === 'single'}
						<!-- `td`, not `th`: screen readers treat an empty header as an error. -->
						<td class="so-table__select" {...binding.state.cellAria}></td>
					{/if}
					<!-- Relay only a provided `header`: snippets are opaque. -->
					{#each binding.state.shownColumns ?? [] as column (column.uid)}
						{#snippet caption(scope: { text: string; sortable: boolean })}
							{@render props.header?.({ ...scope, column })}
						{/snippet}
						<TableColumn ctrl={column} children={props.header ? caption : undefined} />
					{/each}
				</tr>
			</thead><tbody class="so-table__body">
				<!-- Entry key: a row kept in the viewport retains the node that holds grid focus. -->
				{#each binding.state.drawn ?? [] as entry (entry.key)}
					{#if entry.kind === 'filler'}
						<tr
							class="so-table__filler-row"
							aria-hidden="true"
							style={toStyleText(entry.style)}
						>
							<td class="so-table__filler" colspan={binding.state.columnCount}></td>
						</tr>
					{:else}
						<TableRow ctrl={entry.item} cell={props.cell} />
					{/if}
				{/each}
				{#if binding.state.shown?.length === 0}
					<tr class="so-table__empty-row">
						<td class="so-table__empty" colspan={binding.state.columnCount}>
							{@render props.empty?.()}
						</td>
					</tr>
				{/if}
			</tbody>
		</Dynamic>
	</Dynamic>
{/if}
