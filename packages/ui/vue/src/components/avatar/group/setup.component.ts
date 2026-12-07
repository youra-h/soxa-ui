import { AvatarGroupDescriptor } from '@soxa-ui/setup'
import { useAdapter, useExpose, createVueAdapterContext, type SetupContext } from '../../../adapter'
import BaseAvatarGroup, { type AvatarGroupProps } from './base.component'

export function useSetupAvatarGroup(props: AvatarGroupProps, { emit }: Pick<SetupContext, 'emit'>) {
	const adapter = createVueAdapterContext(AvatarGroupDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	return useAdapter(adapter, props, emit)
}

export default {
	name: '_AvatarGroup',
	extends: BaseAvatarGroup,
	expose: useExpose(),

	setup(props: AvatarGroupProps, context: SetupContext) {
		return useSetupAvatarGroup(props, context)
	},
}
