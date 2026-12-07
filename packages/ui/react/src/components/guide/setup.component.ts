import { GuideDescriptor } from '@soxa-ui/setup'
import { useClickAction, useComponent } from '../../adapter'
import type { GuideProps } from './base.component'

export function useSetupGuide(props: GuideProps) {
	const binding = useComponent(
		(create) => create(GuideDescriptor(), { ctrl: props.ctrl, props }),
		props,
	)
	const ctrl = binding.ctrl
	const previous = useClickAction(() => ctrl.previous())
	const next = useClickAction(() => ctrl.next())
	const close = useClickAction(() => ctrl.requestClose('button'))

	return { ...binding, previous, next, close }
}
