import type { ReactElement } from 'react'
import { Elevate, hasSlot, renderSlot, toRootProps } from '../../adapter'
import { AccordionItem } from './item'
import { useSetupAccordion } from './setup.component'
import type { AccordionProps } from './base.component'

/**
 * Accordion — the set of expanding sections; section slots — AGENTS.md
 * (React), «Слоты».
 */
export function Accordion(props: AccordionProps): ReactElement | null {
	return renderAccordion(useSetupAccordion(props), props)
}

/** What the accordion markup needs from its binding. */
export type TAccordionBinding = Pick<
	ReturnType<typeof useSetupAccordion>,
	'ref' | 'forwardProps' | 'state' | 'layer'
>

/**
 * Accordion markup over its binding.
 *
 * The item slots go to each section as the owner's own props, not already
 * called: calling one here would build a new React element on every redraw
 * of the owner, defeating the section's render boundary regardless of it —
 * `memo` sees a new `children`/prop reference and redraws anyway. The
 * section calls them itself, with its own `ctrl` in their scope, the item
 * identity it already carries as a stable prop (AGENTS.md, Pitfalls).
 */
export function renderAccordion(
	{ ref, forwardProps, state, layer }: TAccordionBinding,
	props: AccordionProps,
): ReactElement | null {
	const { rendered, shown, attrs } = state

	if (!rendered) return null

	return (
		<div {...toRootProps(ref, state, [attrs], forwardProps)}>
			<Elevate layer={layer}>
				{hasSlot(props.children)
					? renderSlot(props.children)
					: shown?.map((item) => (
							<AccordionItem
								key={item.uid}
								ctrl={item}
								arrow-icon={props['item-arrow-icon']}
								leading={props['item-leading']}
								header={props.item}
								trailing={props['item-trailing']}
							>
								{props['item-content']}
							</AccordionItem>
						))}
			</Elevate>
		</div>
	)
}
