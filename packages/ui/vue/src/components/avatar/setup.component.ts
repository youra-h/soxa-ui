import { AvatarDescriptor } from '@soxa-ui/setup'
import { useAdapter, useExpose, createVueAdapterContext, type SetupContext } from '../../adapter'
import BaseAvatar, { type AvatarProps } from './base.component'

export function useSetupAvatar(props: AvatarProps, { emit }: Pick<SetupContext, 'emit'>) {
	const adapter = createVueAdapterContext(AvatarDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	return useAdapter(adapter, props, emit)
}

export default {
	name: '_Avatar',
	extends: BaseAvatar,
	expose: useExpose(),

	setup(props: AvatarProps, context: SetupContext) {
		return useSetupAvatar(props, context)
	},
}
