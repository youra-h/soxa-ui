import { GuideDescriptor } from '@soxa-ui/setup'
import {
	createVueAdapterContext,
	exposeRoot,
	extendBinding,
	useAdapter,
	useExpose,
	roleIcon,
	type SetupContext,
} from '../../adapter'
import BaseGuide, { type GuideProps } from './base.component'

export function useSetupGuide(
	props: GuideProps,
	{ emit, expose }: Pick<SetupContext, 'emit' | 'expose'>,
) {
	const adapter = createVueAdapterContext(GuideDescriptor(), { ctrl: props.ctrl, props })
	const binding = useAdapter(adapter, props, emit)

	exposeRoot(expose, binding.rootElement)

	return extendBinding(binding, { guide: adapter.instance, closeIcon: roleIcon('close') })
}

export default {
	name: '_Guide',
	extends: BaseGuide,
	expose: useExpose(),
	setup(props: GuideProps, context: SetupContext) {
		return useSetupGuide(props, context)
	},
}
