import { AvatarGroupDescriptor } from '@soxa-ui/setup'
import { createSvelteAdapterContext, useAdapter, type TRootReceiver } from '../../../adapter'
import type { AvatarGroupProps } from './base.component'

export type TAvatarGroupBinding = Pick<
	ReturnType<typeof setupAvatarGroup>,
	'state' | 'forwardProps' | 'attachElement'
>

export function setupAvatarGroup(
	getProps: () => AvatarGroupProps,
	mountId: string,
	receive: TRootReceiver,
) {
	const adapter = createSvelteAdapterContext(AvatarGroupDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	})

	return useAdapter(adapter, getProps, receive)
}
