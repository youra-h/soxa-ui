import { SkeletonDescriptor } from '@soxa-ui/setup'
import { createSvelteAdapterContext, useAdapter, type TRootReceiver } from '../../adapter'
import type { SkeletonProps } from './base.component'

export type TSkeletonBinding = Pick<
	ReturnType<typeof setupSkeleton>,
	'state' | 'forwardProps' | 'attachElement'
>

export function setupSkeleton(
	getProps: () => SkeletonProps,
	mountId: string,
	receive: TRootReceiver,
) {
	const adapter = createSvelteAdapterContext(SkeletonDescriptor(), {
		ctrl: getProps().ctrl,
		props: getProps(),
		mountId,
	})

	return useAdapter(adapter, getProps, receive)
}
