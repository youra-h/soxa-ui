import type { ElementType, ReactElement } from 'react'
import { toRootProps } from '../../../adapter'
import { useSetupListBoxSeparator } from './setup.component'
import type { ListBoxSeparatorProps } from './base.component'

export function ListBoxSeparator(props: ListBoxSeparatorProps): ReactElement | null {
	return renderListBoxSeparator(useSetupListBoxSeparator(props), props)
}

/** What the ListBoxSeparator markup needs from its binding. */
export type TListBoxSeparatorBinding = Pick<
	ReturnType<typeof useSetupListBoxSeparator>,
	'ref' | 'forwardProps' | 'state'
>

export function renderListBoxSeparator(
	{ ref, forwardProps, state }: TListBoxSeparatorBinding,
	_props: ListBoxSeparatorProps,
): ReactElement | null {
	const { rendered, tag, attrs, aria, dataset } = state

	if (!rendered) return null

	const Tag = tag as ElementType

	return <Tag {...toRootProps(ref, state, [attrs, aria, dataset], forwardProps)} />
}
