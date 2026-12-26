import { Show, type JSX } from 'solid-js'
import { Root, createRootProps } from '../../../adapter'
import { setupSliderItem } from './setup.component'
import type { SliderItemProps } from './base.component'

export function SliderItem(props: SliderItemProps): JSX.Element {
	return renderSliderItem(setupSliderItem(props))
}

export type TSliderItemBinding = Pick<
	ReturnType<typeof setupSliderItem>,
	'state' | 'forwardProps' | 'ref'
>

export function renderSliderItem(binding: TSliderItemBinding): JSX.Element {
	const state = binding.state
	const root = createRootProps(() => ({
		state,
		sets: [state.attrs, state.dataset],
		forward: binding.forwardProps(),
		style: state.slider_rangeStyle,
	}))

	return (
		<Show when={state.rendered}>
			<Root tag={state.tag} attributes={root} ref={binding.ref} />
		</Show>
	)
}
