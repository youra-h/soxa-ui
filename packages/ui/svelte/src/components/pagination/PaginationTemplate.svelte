<script lang="ts">
	import { requestPaginationPage, submitPaginationPage } from '@soxa-ui/plugins'
	import type { DescriptorSlots, PopoverDescriptor } from '@soxa-ui/setup'
	import { clickAction, Dynamic, roleIcon, toRootProps } from '../../adapter'
	import { Button } from '../button'
	import { Icon } from '../icon'
	import { Input } from '../input'
	import { Popover } from '../popover'
	import { PaginationItem } from './item'
	import type { PaginationProps } from './base.component'

	import type { TPaginationBinding } from './setup.component'

	type TTriggerScope = DescriptorSlots<typeof PopoverDescriptor>['trigger']

	let { binding, props }: { binding: TPaginationBinding; props: PaginationProps } = $props()
	const prev = clickAction(() => binding.ctrl.prev())
	const next = clickAction(() => binding.ctrl.next())
	const jump = clickAction(requestPaginationPage)

	// The theme mirrors the shared arrow icon for the previous-page action.
	const ARROW = roleIcon('arrowRight')
</script>

<!-- Keys identify window positions so a page can retain its node and focus. -->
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
	<Button
		embedded="pagination.prev"
		type="button"
		class="so-pagination__prev"
		size={binding.state.size}
		variant={binding.state.variant}
		disabled={binding.state.prevDisabled}
		{@attach prev}
		{...binding.state.prevAria}
	>
		{#if props['prev-icon']}
			{@render props['prev-icon']()}
		{:else}
			<Icon embedded="pagination.prev-icon" tag={ARROW} size={binding.state.size} />
		{/if}
	</Button><ol class="so-pagination__list">
		{#each binding.state.cells ?? [] as cell (cell.key)}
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
										size={binding.state.size}
										variant={binding.state.variant}
										disabled={binding.state.disabled}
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
												{...page.aria}
												{...page.dataset}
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
												{...picker.prevButton.aria}
												{...picker.prevButton.dataset}
												{@attach clickAction(picker.prev)}
											>
												<Icon embedded="pagination.picker-prev-icon" tag={ARROW} />
											</Button>
											<Button
												embedded="pagination.picker-next"
												type="button"
												class="so-pagination__picker-next"
												{...picker.nextButton.aria}
												{...picker.nextButton.dataset}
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
											type="button"
											class="so-pagination__picker-go"
											{@attach jump}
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
		size={binding.state.size}
		variant={binding.state.variant}
		disabled={binding.state.nextDisabled}
		{@attach next}
		{...binding.state.nextAria}
	>
		{#if props['next-icon']}
			{@render props['next-icon']()}
		{:else}
			<Icon embedded="pagination.next-icon" tag={ARROW} size={binding.state.size} />
		{/if}
	</Button>
</Dynamic>
