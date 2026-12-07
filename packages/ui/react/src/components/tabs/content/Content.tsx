import type { ElementType, ReactElement } from 'react'
import { renderSlot, toRootProps } from '../../../adapter'
import { useSetupTabsContent } from './setup.component'
import type { TabsContentProps } from './base.component'

/** TabsContent — панель таба: рисуется, пока активен таб того же `value`. */
export function TabsContent(props: TabsContentProps): ReactElement | null {
	return renderTabsContent(useSetupTabsContent(props), props)
}

/** What the TabsContent markup needs from its binding. */
export type TTabsContentBinding = Pick<
	ReturnType<typeof useSetupTabsContent>,
	'ref' | 'forwardProps' | 'state'
>

export function renderTabsContent(
	{ ref, forwardProps, state }: TTabsContentBinding,
	props: TabsContentProps,
): ReactElement | null {
	const { rendered, active, tag, attrs, aria } = state

	if (!rendered || !active) return null

	const Tag = tag as ElementType

	return (
		<Tag {...toRootProps(ref, state, [attrs, aria], forwardProps)}>
			{renderSlot(props.children)}
		</Tag>
	)
}
