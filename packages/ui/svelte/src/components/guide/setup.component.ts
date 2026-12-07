import { GuideDescriptor } from '@soxa-ui/setup'
import { createSvelteAdapterContext, useAdapter, type TRootReceiver } from '../../adapter'
import type { GuideProps } from './base.component'

export type TGuideBinding = Pick<
	ReturnType<typeof setupGuide>,
	'state' | 'forwardProps' | 'attachElement' | 'ctrl'
>

export function setupGuide(getProps: () => GuideProps, mountId: string, receive: TRootReceiver) {
	const adapter = createSvelteAdapterContext(GuideDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	})

	return useAdapter(adapter, getProps, receive)
}
