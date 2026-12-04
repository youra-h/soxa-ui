<script lang="ts">
	import { submitPaginationPage } from '@soxa-ui/plugins'
	import type { DescriptorSlots, PopoverDescriptor } from '@soxa-ui/setup'
	import { clickAction, Dynamic, roleIcon, toRootProps } from '../../adapter'
	import { Button } from '../button'
	import { Icon } from '../icon'
	import { Input } from '../input'
	import { Popover } from '../popover'
	import { PaginationItem } from './item'
	import { setupPagination } from './setup.component'
	import type { PaginationProps } from './base.component'

	type TTriggerScope = DescriptorSlots<typeof PopoverDescriptor>['trigger']

	let { ref = $bindable(), ...props }: PaginationProps = $props()
	const mountId = $props.id()

	const binding = setupPagination(() => props, mountId, (node) => (ref = node))
	const state = binding.state
	const ctrl = binding.ctrl
	const prev = clickAction(() => ctrl.prev())
	const next = clickAction(() => ctrl.next())

	// Одна иконка на обе стрелки: роли «влево» нет, стрелку «назад» зеркалит тема
	const ARROW = roleIcon('arrowRight')
</script>

<!--
	Стрелки — вне списка: в списке только страницы и пропуски, по порядку окна (`cells`).
	Петля — по ключу места (`cell.key`): страница, оставшаяся при сдвиге окна, — тот же
	экземпляр, и узел с фокусом на нём не пересобирается.
-->
<Dynamic
	rendered={state.rendered}
	tag={state.tag}
	attributes={toRootProps(
		state,
		[state.attrs, state.aria, state.dataset],
		binding.forwardProps,
	)}
	attach={binding.attachElement}
>
	<Button
		embedded="pagination.prev"
		type="button"
		class="so-pagination__prev"
		size={state.size}
		variant={state.variant}
		disabled={state.prevDisabled}
		{@attach prev}
		{...state.prevAria}
	>
		{#if props['prev-icon']}
			{@render props['prev-icon']()}
		{:else}
			<Icon embedded="pagination.prev-icon" tag={ARROW} size={state.size} />
		{/if}
	</Button><ol class="so-pagination__list">
		{#each state.cells ?? [] as cell (cell.key)}
			{#if cell.kind === 'item'}
				{@const page = cell.item}
				{#snippet content(scope: { text: string })}
					{@render props.item?.({ ...scope, item: page })}
				{/snippet}
				<PaginationItem ctrl={page} children={props.item ? content : undefined} />
			{:else}
				{@const picker = cell.picker}
				<li class="so-pagination__ellipsis">
					{#if picker}
						{#key picker.popover.uid}
							<Popover embedded="pagination.picker" ctrl={picker.popover} aria_label={picker.name}>
								{#snippet trigger({ triggerAria, triggerDataset }: TTriggerScope)}
									<Button
										embedded="pagination.ellipsis"
										type="button"
										class="so-pagination__ellipsis-trigger"
										size={state.size}
										variant={state.variant}
										disabled={state.disabled}
										aria_label={picker.name}
										{...triggerAria}
										{...triggerDataset}
									>…</Button>
								{/snippet}
								<div class="so-pagination__picker">
									<div class="so-pagination__picker-heading">
										<span>{picker.labels.hiddenPages}</span>
										<span aria-live="polite" aria-atomic="true">{picker.range}</span>
									</div>
									<div class="so-pagination__picker-pages">
										{#each picker.pages as page (page.position)}
											<Button
												embedded="pagination.picker-page"
												type="button"
												class="so-pagination__picker-page"
												aria-current={page.current ? 'page' : undefined}
												data-selected={page.current ? 'true' : undefined}
												{@attach clickAction(() => picker.choose(page.position))}
											>{page.text}</Button>
										{/each}
									</div>
									{#if picker.paged}
										<div class="so-pagination__picker-arrows">
											<Button
												embedded="pagination.picker-prev"
												type="button"
												class="so-pagination__picker-prev"
												aria_label={picker.labels.previousGroup}
												aria-disabled={picker.prevDisabled}
												data-unavailable={picker.prevDisabled}
												{@attach clickAction(picker.prev)}
											>
												<Icon embedded="pagination.picker-prev-icon" tag={ARROW} />
											</Button>
											<Button
												embedded="pagination.picker-next"
												type="button"
												class="so-pagination__picker-next"
												aria_label={picker.labels.nextGroup}
												aria-disabled={picker.nextDisabled}
												data-unavailable={picker.nextDisabled}
												{@attach clickAction(picker.next)}
											>
												<Icon embedded="pagination.picker-next-icon" tag={ARROW} />
											</Button>
										</div>
									{/if}
									<form class="so-pagination__picker-jump" onsubmit={(event) => submitPaginationPage(event, picker)}>
										<span class="so-pagination__picker-jump-label" aria-hidden="true">{picker.labels.jumpLabel}</span>
										<Input
											embedded="pagination.picker-input"
											class="so-pagination__picker-field"
											name="page"
											size="sm"
											inputmode="numeric"
											type="number"
											aria_label={picker.labels.jump}
										/>
										<Button
											embedded="pagination.picker-go"
											type="submit"
											class="so-pagination__picker-go"
											aria_label={picker.labels.jump}
										>
											<Icon embedded="pagination.picker-go-icon" tag={ARROW} />
										</Button>
									</form>
								</div>
							</Popover>
						{/key}
					{:else}
						…
					{/if}
				</li>
			{/if}
		{/each}
	</ol><Button
		embedded="pagination.next"
		type="button"
		class="so-pagination__next"
		size={state.size}
		variant={state.variant}
		disabled={state.nextDisabled}
		{@attach next}
		{...state.nextAria}
	>
		{#if props['next-icon']}
			{@render props['next-icon']()}
		{:else}
			<Icon embedded="pagination.next-icon" tag={ARROW} size={state.size} />
		{/if}
	</Button>
</Dynamic>
