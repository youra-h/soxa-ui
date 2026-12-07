import { PopoverDescriptor } from '@soxa-ui/setup'
import { useClickAction, useComponent, useRootElement } from '../../adapter'
import type { PopoverProps } from './base.component'

export function useSetupPopover(props: PopoverProps) {
	const binding = useComponent(
		(create) => create(PopoverDescriptor(), { ctrl: props.ctrl, props }),
		props,
	)
	const close = useClickAction(() => {
		binding.ctrl.open = false
	})

	return { ...binding, rootElement: useRootElement(binding.root), close }
}
