import type { ElementType, ReactElement } from 'react'
import { Elevate, renderSlot, toAriaProps, toRootProps } from '../../../adapter'
import { useSetupMenuGroup } from './setup.component'
import type { MenuGroupProps } from './base.component'

/** MenuGroup — пункты меню под общей подписью. */
export function MenuGroup(props: MenuGroupProps): ReactElement | null {
	return renderMenuGroup(useSetupMenuGroup(props), props)
}

/** What the MenuGroup markup needs from its binding. */
export type TMenuGroupBinding = Pick<
	ReturnType<typeof useSetupMenuGroup>,
	'ref' | 'forwardProps' | 'state' | 'layer'
>

export function renderMenuGroup(
	{ ref, forwardProps, state, layer }: TMenuGroupBinding,
	props: MenuGroupProps,
): ReactElement | null {
	const { rendered, tag, label, labelAria, attrs, aria, dataset } = state

	if (!rendered) return null

	const Tag = tag as ElementType

	return (
		<Tag {...toRootProps(ref, state, [attrs, aria, dataset], forwardProps)}>
			{label ? (
				<div className="so-menu-group__label" {...toAriaProps(labelAria)}>
					{label}
				</div>
			) : null}
			<Elevate layer={layer}>{renderSlot(props.children)}</Elevate>
		</Tag>
	)
}
