import type { TPaginationPickerView } from '@soxa-ui/core'
import { requestPaginationPage, submitPaginationPage } from '@soxa-ui/plugins'
import type { ElementType, ReactElement } from 'react'
import {
	Elevate,
	relaySlot,
	renderSlot,
	roleIcon,
	toAriaProps,
	toRootProps,
	useClickAction,
} from '../../adapter'
import { Button } from '../button'
import { Icon } from '../icon'
import { Input } from '../input'
import { Popover } from '../popover'
import { PaginationItem } from './item'
import { useSetupPagination } from './setup.component'
import type { PaginationProps } from './base.component'

/** Одна иконка на обе стрелки: роли «влево» нет, стрелку к началу строки зеркалит тема. */
const Arrow = roleIcon('arrowRight')

/**
 * Pagination — стрелка «назад», список страниц и пропусков окна, стрелка «вперёд».
 * docs/agents/patterns.md, «Готовые паттерны» (Pagination).
 */
export function Pagination(props: PaginationProps): ReactElement | null {
	return renderPagination(useSetupPagination(props), props)
}

export type TPaginationBinding = Pick<
	ReturnType<typeof useSetupPagination>,
	'ref' | 'forwardProps' | 'state' | 'layer' | 'prev' | 'next'
>

export function renderPagination(
	{ ref, forwardProps, state, layer, prev, next }: TPaginationBinding,
	props: PaginationProps,
): ReactElement | null {
	const {
		rendered,
		tag,
		attrs,
		aria,
		dataset,
		size,
		variant,
		disabled,
		prevDisabled,
		nextDisabled,
		prevAria,
		nextAria,
		cells,
	} = state

	if (!rendered) return null

	const Tag = tag as ElementType

	return (
		<Tag {...toRootProps(ref, state, [attrs, aria, dataset], forwardProps)}>
			<Elevate layer={layer}>
				<Button
					embedded="pagination.prev"
					type="button"
					className="so-pagination__prev"
					size={size}
					variant={variant}
					disabled={prevDisabled}
					ref={prev}
					{...toAriaProps(prevAria)}
				>
					{renderSlot(props['prev-icon']) ?? (
						<Icon embedded="pagination.prev-icon" tag={Arrow} size={size} />
					)}
				</Button>

				<ol className="so-pagination__list">
					{cells?.map((cell) =>
						cell.kind === 'item' ? (
							<PaginationItem key={cell.key} ctrl={cell.item}>
								{relaySlot(props.item, { item: cell.item })}
							</PaginationItem>
						) : (
							<li key={cell.key} className="so-pagination__ellipsis">
								{cell.picker ? (
									<Picker
										key={cell.picker.popover.uid}
										picker={cell.picker}
										size={size}
										variant={variant}
										disabled={disabled}
									/>
								) : (
									'…'
								)}
							</li>
						),
					)}
				</ol>

				<Button
					embedded="pagination.next"
					type="button"
					className="so-pagination__next"
					size={size}
					variant={variant}
					disabled={nextDisabled}
					ref={next}
					{...toAriaProps(nextAria)}
				>
					{renderSlot(props['next-icon']) ?? (
						<Icon embedded="pagination.next-icon" tag={Arrow} size={size} />
					)}
				</Button>
			</Elevate>
		</Tag>
	)
}

function Picker({
	picker,
	size,
	variant,
	disabled,
}: Pick<PaginationProps, 'size' | 'variant' | 'disabled'> & { picker: TPaginationPickerView }) {
	const prev = useClickAction(picker.prev)
	const next = useClickAction(picker.next)
	const jump = useClickAction(requestPaginationPage)

	return (
		<Popover
			embedded="pagination.picker"
			ctrl={picker.popover}
			aria_label={picker.name}
			trigger={({ triggerAria, triggerDataset }) => (
				<Button
					embedded="pagination.ellipsis"
					type="button"
					className="so-pagination__ellipsis-trigger"
					size={size}
					variant={variant}
					disabled={disabled}
					aria_label={picker.name}
					{...toAriaProps(triggerAria)}
					{...toAriaProps(triggerDataset)}
				>
					…
				</Button>
			)}
		>
			<div className="so-pagination__picker">
				<div className="so-pagination__picker-heading">
					<span>{picker.labels.hiddenPages}</span>
					<span aria-live="polite" aria-atomic="true">
						{picker.range}
					</span>
				</div>
				<div className="so-pagination__picker-pages">
					{picker.pages.map((page) => (
						<PickerPage key={page.position} page={page} choose={picker.choose} />
					))}
				</div>
				{picker.paged && (
					<div className="so-pagination__picker-arrows">
						<Button
							embedded="pagination.picker-prev"
							type="button"
							className="so-pagination__picker-prev"
							{...toAriaProps(picker.prevButton.aria)}
							{...toAriaProps(picker.prevButton.dataset)}
							ref={prev}
						>
							<Icon embedded="pagination.picker-prev-icon" tag={Arrow} />
						</Button>
						<Button
							embedded="pagination.picker-next"
							type="button"
							className="so-pagination__picker-next"
							{...toAriaProps(picker.nextButton.aria)}
							{...toAriaProps(picker.nextButton.dataset)}
							ref={next}
						>
							<Icon embedded="pagination.picker-next-icon" tag={Arrow} />
						</Button>
					</div>
				)}
				<form
					className="so-pagination__picker-jump"
					onSubmit={(event) => submitPaginationPage(event, picker)}
				>
					<span className="so-pagination__picker-jump-label" aria-hidden="true">
						{picker.labels.jumpLabel}
					</span>
					<Input
						embedded="pagination.picker-input"
						className="so-pagination__picker-field"
						name="page"
						size="sm"
						inputMode="numeric"
						type="number"
						aria_label={picker.labels.jump}
					/>
					<Button
						embedded="pagination.picker-go"
						type="button"
						className="so-pagination__picker-go"
						ref={jump}
						aria_label={picker.labels.jump}
					>
						<Icon embedded="pagination.picker-go-icon" tag={Arrow} />
					</Button>
				</form>
			</div>
		</Popover>
	)
}

function PickerPage({
	page,
	choose,
}: {
	page: TPaginationPickerView['pages'][number]
	choose: TPaginationPickerView['choose']
}) {
	const activate = useClickAction(() => choose(page.position))

	return (
		<Button
			embedded="pagination.picker-page"
			type="button"
			className="so-pagination__picker-page"
			{...toAriaProps(page.aria)}
			{...toAriaProps(page.dataset)}
			ref={activate}
		>
			{page.text}
		</Button>
	)
}
