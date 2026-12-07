<script lang="ts">
	import { Dynamic, runsOf, toRootProps } from '../../../adapter'
	import { CheckBox } from '../../check-box'

	import type { TableRowProps } from './base.component'
	import type { TTableRowBinding } from './setup.component'

	let { binding, props }: { binding: TTableRowBinding; props: TableRowProps } = $props()
	// Cells add the row to the `cell` slot scope
</script>

<!--
	The checkbox is accessed only in the `selecting` branch because the table item adapter getter
	creates it. Cells iterate by column: entries change, while the grid-focus node stays the same.
	Cells need no separate render boundary: Svelte updates only expressions that read changed state.
	Branches wrap the cell loop: a Svelte branch is a block with a branch manager, effects, and an
	anchor, which added noticeable row memory for every table cell (benchmarks/table/svelte.md).
	Slot versus text uses one branch per row; row headers use one branch per run with the same
	`rowHeader` (`runsOf`). Cells are adjacent: Svelte whitespace would become text in the row.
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
	{#if binding.state.selecting}<td class="so-table-row__select" {...binding.state.cellAria}>
			<CheckBox
				embedded="table.select"
				ctrl={binding.context?.adapters.table.checkBox}
				aria_labelledBy={binding.state.rowHeaderId}
			/>
		</td>{/if}{#if props.cell}{#each runsOf(binding.state.cells ?? [], 'rowHeader') as run}{#if run.value}{#each run.items as cell (cell.column.uid)}<th
						class="so-table-row__cell"
						scope="row"
						{...cell.dataset}
						{...binding.state.cellAria}
						{...cell.aria}
					>
						{@render props.cell({ row: binding.ctrl, column: cell.column, value: cell.value })}
					</th>{/each}{:else}{#each run.items as cell (cell.column.uid)}<td
						class="so-table-row__cell"
						{...cell.dataset}
						{...binding.state.cellAria}
						{...cell.aria}
					>
						{@render props.cell({ row: binding.ctrl, column: cell.column, value: cell.value })}
					</td>{/each}{/if}{/each}{:else}{#each runsOf(binding.state.cells ?? [], 'rowHeader') as run}{#if run.value}{#each run.items as cell (cell.column.uid)}<th
						class="so-table-row__cell"
						scope="row"
						{...cell.dataset}
						{...binding.state.cellAria}
						{...cell.aria}
					>
						{cell.text}
					</th>{/each}{:else}{#each run.items as cell (cell.column.uid)}<td
						class="so-table-row__cell"
						{...cell.dataset}
						{...binding.state.cellAria}
						{...cell.aria}
					>
						{cell.text}
					</td>{/each}{/if}{/each}{/if}
</Dynamic>
