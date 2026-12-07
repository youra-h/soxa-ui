import type { JSX } from 'solid-js'
import { Elevate, renderSlot } from '../../adapter'
import { setupVirtual } from './setup.component'
import type { VirtualProps } from './base.component'

/** Окно для длинных списков: коллекции внутри рисуют только видимое; своего узла нет. */
export function Virtual(props: VirtualProps): JSX.Element {
	return renderVirtual(setupVirtual(props), props)
}

export type TVirtualBinding = Pick<ReturnType<typeof setupVirtual>, 'layer'>

export function renderVirtual(binding: TVirtualBinding, props: VirtualProps): JSX.Element {
	return <Elevate layer={binding.layer}>{renderSlot(props.children)}</Elevate>
}
