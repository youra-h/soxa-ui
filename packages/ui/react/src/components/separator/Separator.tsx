import type { ElementType, ReactElement } from 'react'
import { toRootProps } from '../../adapter'
import { useSetupSeparator } from './setup.component'
import type { SeparatorProps } from './base.component'

export function Separator(props: SeparatorProps): ReactElement | null {
	return renderSeparator(useSetupSeparator(props))
}

export type TSeparatorBinding = Pick<
	ReturnType<typeof useSetupSeparator>,
	'ref' | 'forwardProps' | 'state'
>

export function renderSeparator({
	ref,
	forwardProps,
	state,
}: TSeparatorBinding): ReactElement | null {
	const { rendered, tag, attrs, aria, dataset } = state

	if (!rendered) return null

	const Tag = tag as ElementType

	return <Tag {...toRootProps(ref, state, [attrs, aria, dataset], forwardProps)} />
}
