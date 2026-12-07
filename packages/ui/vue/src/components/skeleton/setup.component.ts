import { SkeletonDescriptor } from '@soxa-ui/setup'
import { useAdapter, useExpose, createVueAdapterContext, type SetupContext } from '../../adapter'
import BaseSkeleton, { type SkeletonProps } from './base.component'

export function useSetupSkeleton(props: SkeletonProps, { emit }: Pick<SetupContext, 'emit'>) {
	const adapter = createVueAdapterContext(SkeletonDescriptor(), {
		ctrl: props.ctrl,
		props,
	})

	// The template applies layout_styles to the root.
	return useAdapter(adapter, props, emit)
}

export default {
	name: '_Skeleton',
	extends: BaseSkeleton,
	expose: useExpose(),
	setup(props: SkeletonProps, context: SetupContext) {
		return useSetupSkeleton(props, context)
	},
}
