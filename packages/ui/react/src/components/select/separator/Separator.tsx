import type { ElementType, ReactElement } from 'react'
import { toRootProps } from '../../../adapter'
import { useSetupSelectSeparator } from './setup.component'
import type { SelectSeparatorProps } from './base.component'

export function SelectSeparator(props: SelectSeparatorProps): ReactElement | null {
	return renderSelectSeparator(useSetupSelectSeparator(props), props)
}

/** What the SelectSeparator markup needs from its binding. */
export type TSelectSeparatorBinding = Pick<
	ReturnType<typeof useSetupSelectSeparator>,
	'ref' | 'forwardProps' | 'state'
>

export function renderSelectSeparator(
	{ ref, forwardProps, state }: TSelectSeparatorBinding,
	_props: SelectSeparatorProps,
): ReactElement | null {
	const { rendered, tag, attrs, aria, dataset } = state

	if (!rendered) return null

	const Tag = tag as ElementType

	return <Tag {...toRootProps(ref, state, [attrs, aria, dataset], forwardProps)} />
}
