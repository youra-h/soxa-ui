import { BadgeDescriptor } from '@soxa-ui/setup'
import { useAdapter, useExpose, createVueAdapterContext, type SetupContext } from '../../adapter'
import BaseBadge, { type BadgeProps } from './base.component'

export function useSetupBadge(props: BadgeProps, { emit }: Pick<SetupContext, 'emit'>) {
	const adapter = createVueAdapterContext(BadgeDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	return useAdapter(adapter, props, emit)
}

export default {
	name: '_Badge',
	extends: BaseBadge,
	expose: useExpose(),
	setup(props: BadgeProps, context: SetupContext) {
		return useSetupBadge(props, context)
	},
}
