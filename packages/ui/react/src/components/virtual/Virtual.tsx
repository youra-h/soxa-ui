import type { ReactElement } from 'react'
import { Elevate, renderSlot } from '../../adapter'
import { useSetupVirtual } from './setup.component'
import type { VirtualProps } from './base.component'

/** Virtual — окно для длинных списков; своего узла нет, только слой лифта. */
export function Virtual(props: VirtualProps): ReactElement {
	return renderVirtual(useSetupVirtual(props), props)
}

export type TVirtualBinding = Pick<ReturnType<typeof useSetupVirtual>, 'layer'>

export function renderVirtual({ layer }: TVirtualBinding, props: VirtualProps): ReactElement {
	return <Elevate layer={layer}>{renderSlot(props.children)}</Elevate>
}
