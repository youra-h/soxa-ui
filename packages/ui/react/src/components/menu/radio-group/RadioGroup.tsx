import type { ElementType, ReactElement } from 'react'
import { Elevate, renderSlot, toAriaProps, toRootProps } from '../../../adapter'
import { useSetupMenuRadioGroup } from './setup.component'
import type { MenuRadioGroupProps } from './base.component'

/** MenuRadioGroup — переключатели меню под общей подписью: роль `group`, не `radiogroup` (APG). */
export function MenuRadioGroup(props: MenuRadioGroupProps): ReactElement | null {
	return renderMenuRadioGroup(useSetupMenuRadioGroup(props), props)
}

/** What the MenuRadioGroup markup needs from its binding. */
export type TMenuRadioGroupBinding = Pick<
	ReturnType<typeof useSetupMenuRadioGroup>,
	'ref' | 'forwardProps' | 'state' | 'layer'
>

export function renderMenuRadioGroup(
	{ ref, forwardProps, state, layer }: TMenuRadioGroupBinding,
	props: MenuRadioGroupProps,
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
